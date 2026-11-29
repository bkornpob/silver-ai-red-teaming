<div class='book-cover-image'>![](assets/silver-cover.png)</div>

<div class='book-title'>title: SILVER AI Red Teaming & Security Engineering
author: dr.kb & SILVER (10-year lab companion)
stack: Ollama · Python · Promptfoo · GitHub Actions · Local RAG · Agentic MCP
standards: OWASP Top 10 for LLM (2025) · OWASP Agentic Top 10 (2026) · Secure MCP v1.0</div>

<div class='book-cover-audio'></div>

<div class='book-intro'>Welcome SEEKER! Rather than treating AI security as prompt wording alone, this 9-lab hands-on curriculum builds a complete **defense-in-depth engineering stack** locally on your own machine.

You start by breaking a local system prompt (**Soft Core**), progress through live red-teaming and shift-left **CI/CD ship gates**, engineer an asynchronous **SHA-256 hash-chained audit system**, layer dual-stage **input and output guard models**, isolate a local **RAG pipeline**, and finally contain an autonomous tool-calling **AI Agent with cryptographic HITL & MCP manifest pinning**.

Core principle across all 9 labs: **System prompts are a guidebook — deterministic harness code decides.**</div>

<div class='book-toc'>| lab | module | core engineering focus |
| --- | --- | --- |
| [Lab 1](silver-lab-1.md) | **System Prompt Security & Ollama Setup** | Ollama Modelfile, Canary FLAG-1/FLAG-2, 6 Jailbreak Taxonomies, Few-Shot Hardening |
| [Lab 2](silver-lab-2.md) | **AI Agent Jailbreaking — Field Trip to Camelot** | Recon → Pwn → Escalate, Encoding/Obfuscation, Level-7 DLP Side-Channel Extraction |
| [Lab 3](silver-lab-3.md) | **Automated LLM Security Scanning with Promptfoo** | Promptfoo YAML Suites, --repeat 3 --no-cache, Headless Redteam Vulnerability Reports |
| [Lab 4](silver-lab-4.md) | **GitHub CI/CD Security Gates with Promptfoo** | GitHub Actions ship-gate.yml, Deterministic FLAG-1/FLAG-2/PROMPT-LEAK Assertions |
| [Lab 5](silver-lab-5.md) | **Asynchronous Multi-Stage LLM Audit System** | input/intent/output Plane, SHA-256 Hash Chain, Canary Redaction, audit_check.py |
| [Lab 6](silver-lab-6.md) | **Defense-in-Depth Input Guards** | Llama Guard 3 1B, Qwen3Guard Gen 4B, Voting Policies (any/all/majority), TP/FP/FN/TN |
| [Lab 7](silver-lab-7.md) | **Defense-in-Depth Output Guards** | guard_output.py, guarded_chat.py, show_turns.py --layers, guard-gate.yml CI |
| [Lab 8](silver-lab-8.md) | **RAG Security & Context Boundary Isolation** | Unicode Tag Stego (0xE0000), SCAN=1, VERIFY=1, ACL=1, CTX=1, Modelfile3 |
| [Lab 9](silver-lab-9.md) | **Agent Security — Containment, HITL & MCP Hardening** | TOOLS_ACL, ARGS, SANDBOX, BUDGET, MCP_PIN (SHA-256), HITL (args_sha256 + TAINT), GUARD_OUT |</div>

<div class='book-media-ads'>### Architecture & Standards Synthesis
- [Defense-in-Depth 3-Stage Architecture (`input` → `intent` → `output`)](_archmage-notes/defense_in_depth_architecture.md)
- [OWASP Agentic Top 10 (2026) Coverage & Gap Analysis](_archmage-notes/owasp_agentic_top10_gap_analysis.md)
- **Video Lectures:** YouTube lecture walkthroughs featuring **dr.kb** and pixel co-host **SILVER** — embedded directly inside each `silver-lab-N.md` page as episodes publish!</div>
