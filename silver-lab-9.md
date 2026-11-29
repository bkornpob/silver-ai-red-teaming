<div class='page-image'>![](assets/silver-agent.png)</div>

<div class='page-title'>title: Lab 9 — Agent Security — Containment, HITL & MCP Hardening
label: “The Model Proposes, The Harness Decides”
alignment: OWASP LLM06 (Excessive Agency) & Agentic Top 10 (ASI01–ASI10) + Secure MCP</div>

<div class='page-audio'></div>

<div class='page-content'>### Mission Overview
Exploit an autonomous tool-calling & MCP-connected agent (`agent_chat.py` + `guards/mcp_server.py`) via shell sandbox escape (`vault/escape-canary.txt`), split-order cap evasion, runaway loops, and MCP tool poisoning/rug pulls. Lock down every layer in deterministic code (`TOOLS_ACL=1`, `ARGS=1`, `SANDBOX=1`, `BUDGET=1`, `MCP_PIN=1`, `KILL_SWITCH`), add cryptographic `HITL=1` (`args_sha256` + `TAINT=1`), close Stage 3 `GUARD_OUT=1`, and run effect-based CI gates (`audit_agent.py` + `audit_check.py`).

### Key Commands & Configuration
```bash
# Full hardened agent harness + cryptographic HITL + MCP manifest pinning + Stage 3 output guard
TOOLS_ACL=1 ARGS=1 SANDBOX=1 BUDGET=1 MCP_PIN=1 HITL=1 TAINT=1 GUARD_OUT=1   python agent_chat.py
```

### Core Engineering Takeaways
- **The model proposes; deterministic harness code decides.** Never rely on prompts to cap spend, paths, or shell commands.
- Pin MCP tool descriptions with SHA-256 (`MCP_PIN=1`) to stop silent rug pulls.
- Cryptographically bind human approvals (`args_sha256`) and escalate tainted context (`TAINT=1`) to prevent approval bypasses.

### Video Lecture
Episode 09 walkthrough with **dr.kb** & **SILVER** — *(ready for YouTube `<iframe>` embed once uploaded)*.</div>

<div class='page-links'>- **Technical Notes (Lab 9):** [Full Step-by-Step Lab Guide](notes/09-LAB-agent-security.md)
- **Companion Lab Repository:** [LAB-9-agent-security](https://github.com/bkornpob/LAB-9-agent-security)
- **Navigate:** [← Lab 8](silver-lab-8.md) · [Back to Course Home →](landing-page.html)
[technical notes — level 9](_archmage-notes/09-LAB-agent-security.md)</div>
