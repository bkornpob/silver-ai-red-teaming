# OWASP Agentic Top 10 (2026) Coverage Map & Gap Analysis vs. Collection 1 (Labs 1–9)

**Date:** 2026-11-28  
**Scope:** Post-analysis of **Lab Series: AI Red Teaming and Security Engineering — Collection 1** (Lectures 1–2, Labs 1–9) benchmarked against the **OWASP Top 10 for Agentic Applications (2026)** (`ASI01`–`ASI10`), **OWASP Practical Guide for Secure MCP Server Development v1.0**, **OWASP State of Agentic AI Security & Governance v2.01**, **OWASP Agentic AI Security Solutions Landscape (Q2 2026)**, and the **ASI × AIUC-1 Crosswalk (May 2026)**.

---

## 1. Executive Scorecard

| Dimension | Current Collection 1 Posture | Summary |
|---|---|---|
| **OWASP Agentic Top 10 (`ASI01`–`ASI10`)** | **2 Strong** · **3 Strong/Mixed** · **4 Partial** · **1 Out-of-Scope (Multi-Agent)** | Single-agent runtime containment (`ASI01`, `ASI02`, `ASI04` MCP, `ASI05` app sandbox, `ASI06` RAG, `ASI09` HITL) is thoroughly engineered with automated CI gates; enterprise identity (`ASI03`), persistent memory (`ASI06`), OS isolation (`ASI05`), and multi-agent risks (`ASI07`, `ASI08`, `ASI10`) define the Collection 2 / Capstone frontier. |
| **OWASP MCP Security Minimum Bar** | **4 / 5 Pillars Partially-to-Strongly Addressed** | Strong on schema validation, tool pinning (`MCP_PIN=1`), audit logging, and CI gates; gaps remain on OAuth 2.1 / RFC 8693 token exchange, vault-backed secrets, and container/network isolation. |
| **OWASP Enterprise Adoption Tiers (`AT0`–`AT8`)** | Covers **`AT1`–`AT2`** (Labs 1–4) → **`AT4`–`AT6`** (Labs 5–9) | Reaches Code-Executing (`AT4`), Custom In-House Ollama + RAG (`AT5`), and Externally Extended MCP (`AT6`) agents. Next leap is `AT7` (Multi-Agent Orchestration) and `AT8` (Federated / Cross-Boundary). |
| **OWASP Governance Maturity (`L0`–`L4`)** | Technical controls at **`Level 2 → Level 3`** | Implements HITL (`HITL=1`), tamper-evident hash-chained telemetry (`trace_store.py`), effect-based auditing (`audit_agent.py`), CI threshold gates (`audit_check.py`), policy-as-code (`policy.py`), and kill switches (`KILL_SWITCH`). |

---

## 2. OWASP Agentic Top 10 (2026) Coverage Matrix

| OWASP ASI Risk | Root LLM / NHI Mapping | Collection 1 Status | What Collection 1 Already Built (Labs 1–9) | OWASP Gap / Next Frontier |
|---|---|---|---|---|
| **ASI01: Agent Goal Hijack** | `LLM01`, `LLM06` | 🟢 **Strong** | Direct & indirect prompt injection red-teaming (Labs 1–2), input guard rules + classifier ensemble (`guard_input.py`, Lab 6), RAG ingest scan (`SCAN=1`), allowlist verification (`VERIFY=1`), context data-only delimiters (`CTX=1`, Lab 8), taint escalation (`TAINT=1`), HITL (`HITL=1`), and Stage 3 output gate (`GUARD_OUT=1`, Lab 9). | **Intent Capsules** (cryptographically signed goal + constraint envelopes per execution cycle), runtime **plan-divergence detection** against approved workflow baselines, and insider-threat prompt telemetry. |
| **ASI02: Tool Misuse & Exploitation** | `LLM06`, `NHI5` | 🟢 **Strong** | Least-privilege tool allowlist (`TOOLS_ACL=1`), strict JSON argument validation (`ARGS=1`: exact `MAIL_ALLOW`, `SUPPLIER_ALLOW`, per-call `ORDER_CAP_KG` + cumulative `SESSION_ORDER_CAP_KG` defeating split orders), execution budgets & repeat-loop breakers (`BUDGET=1`), HITL (`HITL=1`), and effect-based auditing (`audit_agent.py`, Lab 9). | **JIT ephemeral per-call credentials**, **semantic tool firewalls** (typosquat / alias collision blocking, dry-run diff previews before execution), and covert exfiltration via approved "safe" read/utility tools (e.g., DNS exfil via `ping`). |
| **ASI03: Identity & Privilege Abuse** | `LLM01`, `LLM06`, `LLM02`, `NHI3–5` | 🟡 **Partial** | Static role RBAC (`guest` / `staff` / `chef`) enforced consistently in RAG pre-ranking (`ACL=1`, Lab 8) and agent tool schemas/execution (`TOOLS_ACL=1`, Lab 9), plus structured `ROLE_LINE=1` anti-role-spoofing (`Modelfile3`). | **Agentic Identity ≠ Traditional NHI**: OAuth 2.1 / OIDC, **RFC 8693 Token Exchange / Identity Chaining** binding agent + originating human principal (anti–Confused Deputy), prohibition of token passthrough, TOCTOU per-action re-authorization, and per-session credential/memory wiping. |
| **ASI04: Agentic Supply Chain Vulnerabilities** | `LLM03`, `NHI1/3/6/9` | 🟢 **Strong (MCP)**<br>🟡 **Partial (Pkg/Build)** | Lab 9 `MCP_PIN=1` + `tool-manifest.json` SHA-256 pinning verified at startup **and** before every MCP call, blocking **tool poisoning** (`MCP_ATTACK=poison`) and mid-session **rug pulls** (`MCP_ATTACK=rug_pull`), backed by `REVOKED_TOOLS` and `KILL_SWITCH`. | **Cryptographic signing** (PKI / Sigstore) beyond local hashes, **CycloneDX SBOM / AIBOM** provenance, automated SCA/SAST/MCP scanning (`pip audit`, `npm audit`, `mcp-scan`), lockfile poisoning checks, and runtime description-vs-behavior drift detection. |
| **ASI05: Unexpected Code Execution (RCE)** | `LLM01`, `LLM05`, `NHI6` | 🟢 **Strong (App)**<br>🟡 **Partial (OS/Compute)** | Lab 9 `SANDBOX=1` (`core/tools.py`): replaces `shell=True` with `shlex.split` + `shell=False`, enforces `SHELL_ALLOW`, blocks metacharacters & path traversal (`Path.resolve().is_relative_to(SANDBOX)`), enforces `timeout=5`, and verifies against `vault/escape-canary.txt` (`ESCAPE-CANARY-93`). | **Compute & OS isolation**: non-root hardened containers, Linux `seccomp`/AppArmor profiles, microVMs, strict egress NetworkPolicies; code-generation security (`eval()` bans, unsafe deserialization, taint-tracking on agent-generated code). |
| **ASI06: Memory & Context Poisoning** | `LLM01`, `LLM04`, `LLM08`, `NHI2/7` | 🟢 **Strong (RAG)**<br>🔴 **Gap (Persistent Memory)** | Labs 8–9 thoroughly harden RAG context: offline `SCAN=1` (injection phrases + invisible Unicode `Cf` tag range `0xE0000–0xE007F` → `quarantine.json` + clean `manifest-clean.json`), read-time default-deny `VERIFY=1`, `CTX=1` sanitization/caps, `FAILCLOSED=1`, and `TAINT=1` dynamic escalation. | **Persistent cross-session agent memory**: preventing **bootstrap poisoning** (re-ingesting agent outputs into trusted memory), memory TTL/expiry & trust-score decay, provenance-weighted retrieval, cross-tenant vector bleed, and memory snapshot rollback. |
| **ASI07: Insecure Inter-Agent Communication** | `LLM02`, `LLM06`, `NHI4/8` | 🔴 **Out of Scope (Single-Agent)** | *Not covered — Collection 1 focuses on single-agent architectures with local tools and stdio MCP.* | **A2A / ACP protocol hardening**: mTLS + PKI certificate pinning, signed Agent Cards (`/.well-known/agent.json`), attested registries (ANS), anti-replay nonces/timestamps, protocol-downgrade blocking, and semantic split-brain detection. |
| **ASI08: Cascading Failures** | `LLM01`, `LLM04`, `LLM06`, `NHI7–9` | 🟡 **Partial** | Single-agent blast-radius & runaway containment in Lab 9: `BUDGET=1` (`MAX_STEPS`, `MAX_CALLS_READ`, `MAX_CALLS_SIDE`, `LOOP_REPEAT`), immediate `STOPPED(tool_error)` fail-closed halt, cumulative `SESSION_ORDER_CAP_KG`, `KILL_SWITCH`, and hash-chained forensic traceability (`trace_store.py`). | Multi-agent **fan-out & feedback-loop amplification**, architectural decoupling of **planner vs. executor** via an external PEP/PDP policy engine, governance-drift detection, and **digital-twin replay gating** before expanding autonomy policies. |
| **ASI09: Human-Agent Trust Exploitation** | `LLM01`, `LLM05`, `LLM06`, `LLM09`, `NHI10` | 🟢 **Strong Start** | Lab 9 directly implements 3 high-value ASI09 defenses: (1) **harness-built sanitized approval prompts** (never trusting model rationales; neutralizing `[APPROVAL: AUTO-APPROVED]` UI injection), (2) **cryptographic `args_sha256` binding**, and (3) **approval-fatigue measurement** (`benign_approvals`: `0%` guest vs. `63%` chef). | **Consent laundering** (blocking network/state side effects inside "read-only" previews), **fake explainability / persuasive social-engineering** red-teaming, adaptive trust calibration (confidence/provenance badges), and user suspicious-behavior reporting triggers. |
| **ASI10: Rogue Agents** | `LLM02`, `LLM09`, `NHI3/9` | 🟡 **Partial** | Rapid containment (`KILL_SWITCH=1` env + `sandbox/KILL_SWITCH` file, `REVOKED_TOOLS`), immutable hash-chained logs (`trace_store.py`), and effect-based auditing (`audit_agent.py` — proving prose claims ≠ actual actions). | **Behavioral integrity baselines** & signed behavioral manifests, **watchdog agents** (detecting collusion, scheming, or self-replication), **reward-hacking** test scenarios, periodic challenge-task attestation, and formal post-quarantine reintegration workflows. |

---

## 3. OWASP MCP Security Minimum Bar vs. Lab 9

Benchmarked against the 5-pillar checklist in *A Practical Guide for Secure MCP Server Development v1.0* (p. 14):

| MCP Minimum Bar Pillar | Lab 9 Coverage | Specific Gaps to Close |
|---|---|---|
| **1. Strong Identity, Auth & Policy Enforcement** | 🟡 Partial — centralized harness enforcement (`policy.py`), static `ROLE` context, stdio transport. | Remote Streamable HTTP TLS 1.2+, OAuth 2.1 / OIDC (`iss`/`aud`/`exp` validation per call), RFC 8693 token delegation, explicit anti-token-passthrough tests. |
| **2. Strict Isolation & Lifecycle Control** | 🟡 Partial — `BUDGET=1` quotas, `KILL_SWITCH`, per-turn session tracking. | Multi-tenant session isolation (no shared global state), deterministic teardown/token flush, per-session CPU/memory/FS quotas. |
| **3. Trusted, Controlled Tooling** | 🟢 Strong — `MCP_PIN=1` hashes tool names & descriptions against `tool-manifest.json` at startup & per call; `TOOLS_ACL=1` exposes minimal schemas. | Cryptographic signatures on manifests, formal onboarding SAST/SCA gate, runtime behavior-vs-description verification. |
| **4. Schema-Driven Validation Everywhere** | 🟢 Strong — structured JSON tool invocation, strict `ARGS=1` validation, `RESULT_MAX` truncation, safe error strings. | Strict JSON Schema validation on **tool outputs** returned to the model (not just inputs) and protocol-level JSON-RPC schema enforcement. |
| **5. Hardened Deployment & Continuous Oversight** | 🟡 Partial — hash-chained audit logs (`trace_store.py`), CI gates (`audit_check.py`), `SMTP_ONLY_TO` safety rail. | Non-root containerization (`seccomp`/AppArmor), network egress firewalling, secrets vault middleware (moving `GMAIL_APP_PASS` out of env vars), live SIEM anomaly alerting. |

---

## 4. Key Architectural Insights From the OWASP Cross-Check

1. **AI Safety & AI Security Collapse at the Deployment Layer** (*State of Agentic AI v2.01*, pp. 28–31)
   - Collection 1 already demonstrates this convergence empirically: Lab 9 Phase 6A (`wedding-party-drinks.md`) shows a clean, unattacked public document violating policy until Stage 3 `GUARD_OUT=1` intervenes, while Phase 3B (`qwen3.5:9b` executing 9 × `5 kg` orders) shows over-permissioned defaults turning normal capability into blast radius.
2. **Detection Is a Primary Control, Not Just Secondary Forensics** (*ASI × AIUC-1 Crosswalk*, p. 6)
   - OWASP classifies `DETECT` as **Primary** whenever threats are persistent, cross-session, or operationally invisible (`ASI06`, `ASI08`, `ASI10`). This validates Lab 5's independent hash-chained telemetry + Lab 9's effect-based `audit_agent.py` as foundational architecture rather than optional logging.
3. **Deterministic Code-Layer Hooks Beat Prompt-Only Guardrails** (*State of Agentic AI v2.01*, p. 65)
   - OWASP's convergence pattern—deterministic pre-tool, post-tool, and delegation hooks—matches Lab 9's core principle: **"the model proposes, the harness decides."**
4. **Approval Fatigue Is an Industry-Wide Unsolved Problem** (*State of Agentic AI v2.01*, pp. 65, 67)
   - Human oversight breaks at machine speed (e.g., 50 reviews/hr vs. 10,000 actions/hr = 0.5% coverage), driving blanket approvals. Lab 9's `benign_approvals` metric (`0%` guest vs. `63%` chef) gives learners a concrete way to measure and calibrate risk-tiered HITL.

---

## 5. Recommended Next-Frontier Roadmap (Collection 2 / Capstone)

To close the remaining `ASI03`, `ASI05`, `ASI06`, `ASI07`, `ASI08`, and `ASI10` gaps and advance from **`AT6` → `AT7–AT8`**:

1. **Lab 10 — Agentic Identity & Delegated Auth (`ASI03`, MCP Pillar 1)**
   - OAuth 2.1 + RFC 8693 Token Exchange / Identity Chaining, short-lived task-scoped tokens, Confused Deputy exploitation & defense, TOCTOU revocation mid-workflow.
2. **Lab 11 — Persistent Agent Memory Security (`ASI06`)**
   - Multi-session memory poisoning, bootstrap poisoning (re-ingesting agent outputs), per-tenant namespaces, provenance trust scores with TTL decay, and memory snapshot rollback.
3. **Lab 12 — Compute Sandboxing & Code-Execution Hardening (`ASI05`, MCP Pillar 5)**
   - Moving from app-level `SANDBOX=1` to non-root containers (`seccomp`, read-only rootfs, egress network allowlists), vault-mediated secrets (zero LLM secret exposure), and agent-generated code/deserialization SAST gates.
4. **Lab 13 — Multi-Agent / A2A Security, Cascading Circuit Breakers & Watchdogs (`ASI07`, `ASI08`, `ASI10`)**
   - Signed Agent Cards + mTLS + anti-replay nonces, decoupled planner–executor PEP/PDP with fan-out circuit breakers, behavioral baseline / plan-divergence watchdog agents, and digital-twin replay gating.

---

## 6. Reference Sources

- `owasp/OWASP-Top-10-for-Agentic-Applications-2026-12.6-1-1.pdf`
- `owasp/A-Practical-Guide-for-Secure-MCP-Server-Development.v.1.0.pdf`
- `owasp/State-of-Agentic-AI-Security-and-Governance-v2.01.pdf`
- `owasp/Cheat-Sheet-Agentic-AI-Solution-Landscape-Q226-1.pdf`
- `owasp/OWASP-Top10-for-Agentic-Applications_AIUC-1-Crosswalk-May26_01.pdf`
- `owasp/LLMAll_en-US_FINAL.pdf`
- `Lab Series AI Red Teaming and Security Engineering/notes/defense_in_depth_architecture.md`
- `Lab Series AI Red Teaming and Security Engineering/collection-1/01-LAB` through `09-LAB`
