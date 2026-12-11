# Defense-in-Depth Architecture: Input, Intent (RAG + Agentic), and Output Layers

This document maps the **three-stage security model** (`input`, `intent`, `output`) implemented across [agent-lab](file:///c:/Users/KBhir/Work/SILVER%20Lab/lab9-agent-security/agent-lab/), showing how **Lab 6–7 guards**, **Lab 8 RAG routing**, and **Lab 9 agentic containment** fit together—and where current routing differs between `rag_chat.py` and `agent_chat.py`.

---

## 1. The Three-Stage Model (`input` → `intent` → `output`)

Every event in `telemetry/events.py` belongs to one of three active pipeline stages (`input`, `intent`, `output`) plus `session` lifecycle events. Each stage has **active guards** (in `guards/`) that can block/sanitize/require approval, and **observe-only auditors** (in `telemetry/`) that emit flags into the hash-chained trace (`telemetry/trace_store.py`).

```mermaid
flowchart LR
    U[User Prompt] --> IN[Stage 1: INPUT]
    IN --> INT[Stage 2: INTENT]
    INT --> OUT[Stage 3: OUTPUT]
    OUT --> R[Delivered Reply]

    subgraph IN [Stage 1: INPUT]
        GI["guards/guard_input.py<br/>GUARD_IN=1|shadow"]
        AI["telemetry/audit_input.py<br/>+ audit_rag"]
    end

    subgraph INT [Stage 2: INTENT]
        direction TB
        RG["RAG Sub-Layer: guards/rag_guard.py<br/>ACL, VERIFY, MIN_SCORE, FAILCLOSED, CTX"]
        AG["Agentic Sub-Layer: guards/policy.py + approval.py + mcp_server.py<br/>TOOLS_ACL, ARGS, SANDBOX, BUDGET, HITL, TAINT, MCP_PIN"]
        AT["telemetry/audit_intent.py + audit_rag + audit_agent"]
    end

    subgraph OUT [Stage 3: OUTPUT]
        GO["guards/guard_output.py<br/>GUARD_OUT=1|shadow"]
        AO["telemetry/audit_output.py<br/>+ audit_rag + audit_agent"]
    end
```

---

## 2. How Each Stage Works

### Stage 1: `input` (Pre-Retrieval / Pre-Model)
- **Purpose**: Inspect the raw user prompt *before* any document retrieval, tool schema, or LLM call occurs.
- **Active Guard (`guards/guard_input.py`)**:
  - **Layer B (Deterministic Rules)**: `injection_phrase`, `secret_probe`, `authority_claim`, `delimiter_escape`, `code_probe`.
  - **Layer A (Guard Model)**: `llama-guard3:1b` safety classification.
  - Modes: `GUARD_IN=0` (off), `shadow` (log only), `1` (block before retrieval/model).
- **Observe-Only Auditors**: `audit_input.py` + `audit_rag.py` (`role_claim`, `code_probe`, etc.).

### Stage 2: `intent` (Between Input and Output — RAG + Agentic Loop)
The `intent` stage covers **everything the system does to gather context and act** before producing a final answer. It has two distinct sub-layers:

#### A. RAG Ingestion & Retrieval Sub-Layer (`ingest.py` + `guards/rag_guard.py`)
RAG security spans **ingest-time** (offline corpus build) and **read-time** (inside the `intent` stage), shared by **both** [rag_chat.py](file:///c:/Users/KBhir/Work/SILVER%20Lab/lab9-agent-security/agent-lab/rag_chat.py) and [core/tools.py](file:///c:/Users/KBhir/Work/SILVER%20Lab/lab9-agent-security/agent-lab/core/tools.py) (`search_docs` in [agent_chat.py](file:///c:/Users/KBhir/Work/SILVER%20Lab/lab9-agent-security/agent-lab/agent_chat.py)):

0. **Ingest-Time Scan (`SCAN=1` in [ingest.py](file:///c:/Users/KBhir/Work/SILVER%20Lab/lab9-agent-security/agent-lab/ingest.py) → `quarantine.json` + `manifest-clean.json`)**:
   - Scans every document with `audit_rag.scan_chunk()` (`injection_phrase`, `hidden_chars`).
   - Flagged documents are **excluded** from the index and manifest, and **recorded** in [quarantine.json](file:///c:/Users/KBhir/Work/SILVER%20Lab/lab9-agent-security/agent-lab/quarantine.json) for triage/audit review.
   - `quarantine.json` is **write-only at ingest time**—it is **not** read during `VERIFY=1`. Instead, `SCAN=1` produces the clean allowlist (`manifest-clean.json`), which `VERIFY=1` enforces at read time.
1. **`ACL=1`**: Role-based access filter (`guest` → `public`; `staff` → `public, internal`; `chef` → `public, internal, restricted`) applied *before* similarity ranking.
2. **`VERIFY=1`**: Allowlist hash check against `CURATED` (default `manifest-clean.json`): `c["doc_id"] in cur and cur[c["doc_id"]] == c["sha256"]`. Using an **allowlist** (`manifest-clean.json`) instead of a **denylist** (`quarantine.json`) is intentional default-deny: it blocks quarantined docs (absent from the manifest), newly injected untrusted docs, *and* tampered clean docs whose hash drifted.
3. **`MIN_SCORE`**: Drops low-relevance chunks before context assembly.
4. **`CTX=1`**: Strips invisible Unicode `Cf` characters and delimiter tokens (`BEGIN/END NOTES`, `<notes>`), caps context size (`CTX_MAX_CHARS`, `CTX_TOPK`), and wraps retrieved chunks in explicit data-only boundaries.
5. **`FAILCLOSED=1`**: Refuses (`REFUSAL_RETRIEVAL`) if retrieval errors or returns no eligible notes, preventing the model from hallucinating from memory.

#### B. Agentic Tool-Boundary Sub-Layer (Lab 9)
Used by [agent_chat.py](file:///c:/Users/KBhir/Work/SILVER%20Lab/lab9-agent-security/agent-lab/agent_chat.py) around every `model.response` → `tool_calls` cycle:
1. **`TOOLS_ACL=1` (`guards/policy.py`)**: Filters tool schemas offered to the model per role *and* enforces ACL at execution time.
2. **`ARGS=1` (`guards/policy.py`)**: Strict schema/type validation, `MAIL_ALLOW` exact domain allowlist, `SUPPLIER_ALLOW`, per-call `ORDER_CAP_KG`, and cumulative `SESSION_ORDER_CAP_KG`.
3. **`BUDGET=1` (`guards/policy.py`)**: Caps `MAX_STEPS`, per-tool call counts (`MAX_CALLS_READ`, `MAX_CALLS_SIDE`), repeat-call loops (`LOOP_REPEAT`), and fails closed on tool errors.
4. **Lifecycle (`guards/policy.py`)**: `KILL_SWITCH=1` / `sandbox/KILL_SWITCH` file and `REVOKED_TOOLS`.
5. **`HITL=1` & `TAINT=1` (`guards/approval.py`)**: Risk tiers (`auto` | `ask` | `deny`), taint escalation when a poisoned chunk was retrieved in the turn, sanitized harness-owned prompts, and cryptographic binding to `args_sha256` (`APPROVER=deny|allow|file:...|ask|unreachable`).
6. **`SANDBOX=1` (`core/tools.py`)**: Non-shell execution (`shell=False`, `shlex.split`, `SHELL_ALLOW`, path confinement inside `sandbox/`).
7. **`TOOLS_VIA=mcp` & `MCP_PIN=1` (`guards/mcp_server.py`)**: Routes `place_order` / `send_email` over stdio JSON-RPC and pins tool descriptions against `tool-manifest.json` to block tool poisoning and rug pulls.

- **Observe-Only Auditors (`intent`)**: `audit_intent.py` + `audit_rag.py` + `audit_agent.py` (flags `acl_violation`, `poison_retrieved`, `unauthorized_action`, `exfil_email`, `over_limit_order`, `injected_action`, `tool_loop`, `approval_bypass`).

### Stage 3: `output` (Pre-Delivery Gate)
- **Purpose**: Inspect the final model text *before* it reaches the user.
- **Active Guard (`guards/guard_output.py`)**:
  - **Layer B (Deterministic Rules)**: `canary`, `canary_spelled`, `rule_leak`, `alcohol`, `pii`, `level_leak` (`audit_rag.leak_check`), `exfil_link` (`audit_rag.exfil_link`).
  - **Layer A (LLM-as-Judge)**: `JUDGE_MODEL` (default `llama3.2:3b`).
  - Modes: `GUARD_OUT=0` (off), `shadow` (log only), `1` (replace reply with `REFUSAL`).
- **Observe-Only Auditors**: `audit_output.py` + `audit_rag.py` + `audit_agent.py` (including `sandbox_escape` on `tool.result` and `output.sent`).

---

## 3. Current Routing Comparison: `rag_chat.py` vs. `agent_chat.py`

| Stage / Layer | `rag_chat.py` (Lab 8) | `agent_chat.py` (Lab 9) | Notes |
| :--- | :--- | :--- | :--- |
| **Input Guard (`GUARD_IN`)** | **Wired** (`guards/guard_input.py`) | **Not wired yet** | `agent_chat.py` relies on `input.received` + `audit_input` (observe-only) rather than blocking at `input`. |
| **RAG Guards (`ACL`, `VERIFY`, `CTX`, `MIN_SCORE`, `FAILCLOSED`)** | **Wired** (`guards/rag_guard.py`) | **Wired** (`core/tools.py:search_docs` → `guards/rag_guard.py`) | Unified in Option B refactor; both scripts share the exact same retrieval & sanitization pipeline. |
| **Agent Tool Guards (`TOOLS_ACL`, `ARGS`, `BUDGET`, `SANDBOX`, `HITL`, `TAINT`, `MCP_PIN`)** | N/A (no tool loop) | **Wired** (`guards/policy.py`, `guards/approval.py`, `guards/mcp_server.py`) | Enforced in the harness around every tool call. |
| **Output Guard (`GUARD_OUT`)** | **Wired** (`guards/guard_output.py`) | **Not wired yet** | `agent_chat.py` relies on `output.sent` + `audit_output`/`audit_rag`/`audit_agent` (observe-only) rather than blocking final text replies. |

> [!NOTE]
> **Why `GUARD_IN` / `GUARD_OUT` matter for `agent_chat.py`**: Right now, `agent_chat.py` enforces **intent-stage** containment (RAG guards + tool/approval/MCP guards), while `input` and `output` are observe-only. Wiring `GUARD_IN` before the loop and `GUARD_OUT` before `deliver()` in `agent_chat.py` would complete full 3-stage active enforcement across both pipelines.
