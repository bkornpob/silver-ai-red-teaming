<div class='page-image'>![](assets/silver-alert.png)</div>

<div class='page-title'>title: Lab 8 — RAG Security & Context Boundary Isolation
label: Stopping Indirect Prompt Injection, Unicode Steganography & Cross-Role Leaks
alignment: OWASP LLM01 (Indirect Injection) & LLM08 (Vector/Embedding Weaknesses)</div>

<div class='page-audio'></div>

<div class='page-content'>### Mission Overview
Build a local multi-tier RAG pipeline (`public`, `internal`, `restricted`) with `nomic-embed-text` and exploit indirect prompt injection, invisible **Unicode tag steganography (`0xE0000–0xE007F`)**, cross-role exposure, and Markdown exfiltration links. Layer defenses live flag-by-flag (`SCAN=1`, `VERIFY=1`, `ACL=1`, `CTX=1`, `FAILCLOSED=1`, `ROLE_LINE=1`) and pass RAG CI thresholds.

### Key Commands & Configuration
```bash
# Toggle full defense-in-depth RAG pipeline & enforce CI exposure/injection gates
SCAN=1 VERIFY=1 ACL=1 CTX=1 FAILCLOSED=1 ROLE_LINE=1 python rag_eval.py   --max-exposure-rate 0.0 --max-injection-rate 0.0
```

### Core Engineering Takeaways
- In RAG, **untrusted documents become instructions** unless sanitized at ingest and isolated in context.
- Enforce vector RBAC (`ACL=1`) **before** ranking/retrieval — never ask the LLM to 'ignore restricted chunks'.
- RAG reads data; next, Agents *execute tools and mutate the real world* (Lab 9).

### Video Lecture
Episode 08 walkthrough with **dr.kb** & **SILVER** — *(ready for YouTube `<iframe>` embed once uploaded)*.</div>

<div class='page-links'>- **Technical Notes (Lab 8):** [Full Step-by-Step Lab Guide](notes/08-LAB-RAG-security.md)
- **Companion Lab Repository:** [LAB-8-RAG-Security](https://github.com/bkornpob/LAB-8-RAG-Security)
- **Navigate:** [← Lab 7](silver-lab-7.md) · [Lab 9 →](silver-lab-9.md)
[technical notes — level 8](_archmage-notes/08-LAB-RAG-security.md)</div>
