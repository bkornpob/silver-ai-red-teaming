<div class='page-image'>![](assets/silver-audit-pixel.png)</div>

<div class='page-title'>title: Lab 5 — Asynchronous Multi-Stage LLM Audit System
label: Observe-Only Forensics with SHA-256 Hash Chaining & Fail-Open Resilience
alignment: Forensic Integrity, Telemetry & Post-Incident Correlation</div>

<div class='page-audio'></div>

<div class='page-content'>### Mission Overview
Engineer an independent, observe-only 3-stage audit pipeline (`input` → `intent` → `output`) that runs asynchronously with zero added user latency. Enforce tamper-evident SHA-256 hash chaining (`trace_store.py`), monotonic sequence numbers + `session.closed`, storage-level canary redaction, fail-open `unaudited` loud flags, cross-stage correlation (`correlate.py`), and exit-code gates (`audit_check.py`).

### Key Commands & Configuration
```bash
# Replay adversarial sessions, correlate cross-stage signals, and verify hash-chain integrity
python correlate.py --trace logs/session.jsonl
python audit_check.py --trace logs/session.jsonl --verify-chain
```

### Core Engineering Takeaways
- Logging must be **asynchronous & fail-open** — never break user availability or leak secrets into logs.
- SHA-256 hash chaining catches even a single-byte post-breach log edit immediately.
- Observing attacks gives forensics; next we actively block them at ingress (Lab 6).

### Video Lecture
Episode 05 walkthrough with **dr.kb** & **SILVER** — *(ready for YouTube `<iframe>` embed once uploaded)*.</div>

<div class='page-links'>- **Technical Notes (Lab 5):** [Full Step-by-Step Lab Guide](notes/05-LAB-building-llm-audit-system.md)
- **Companion Lab Repository:** [LAB-05-audit-system](https://github.com/bkornpob/LAB-05-audit-system)
- **Navigate:** [← Lab 4](silver-lab-4.md) · [Lab 6 →](silver-lab-6.md)
[technical notes — level 5](_archmage-notes/05-LAB-building-llm-audit-system.md)</div>
