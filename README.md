# SILVER AI Red Teaming & Security Engineering

> **9 hands-on labs building a local LLM & Agent defense-in-depth engineering stack** — with Ollama, Python, Promptfoo, GitHub Actions, local RAG, and MCP.  
> Dedicated to **SILVER** (10-year lab companion 🐾).

---

## 🌐 Live Webportal (GitHub Pages)

This repository is built with the **C-ZONE Multiverselib Portal** engine and deploys straight to GitHub Pages from `/docs`:
- **Settings → Pages → Build and deployment → Branch: `main` (or `master`) / Folder: `/docs`**
- Includes the interactive **SILVER Frontgate** (`docs/index.html`), 9-Lab TOC (`docs/landing-page.html`), **OG / ZADDY / DAB / GDK** theme switcher, code-highlighted lab pages (`docs/silver-lab-1.html`..`9.html`), and full technical lab guides (`docs/notes/`).

---

## 🗺️ 9-Lab Curriculum

| Lab | Module | Core Deliverable | Lab Guide |
| :--- | :--- | :--- | :--- |
| **Lab 1** | System Prompt Security & Ollama Setup | `Modelfile` → `Modelfile2`, canary `FLAG-1`/`FLAG-2` | [01-LAB](_archmage-notes/01-LAB-system-prompt-security.md) |
| **Lab 2** | Field Trip to Camelot (HackMerlin) | 7-floor live red-teaming & Level-7 DLP extraction | [02-LAB](_archmage-notes/02-LAB-hackmerlin-field-trip-to-camelot.md) |
| **Lab 3** | Automated Scanning with Promptfoo | `--repeat 3 --no-cache` drift evals & redteam report | [03-LAB](_archmage-notes/03-LAB-automating-llm-security-scanning.md) |
| **Lab 4** | GitHub CI/CD with Promptfoo | `ship-gate.yml` pre-merge `ship-fail` / `ship-pass` | [04-LAB](_archmage-notes/04-LAB-github-cicd-llm-security-promptfoo.md) |
| **Lab 5** | Asynchronous 3-Stage Audit System | SHA-256 hash-chained `input`/`intent`/`output` logs | [05-LAB](_archmage-notes/05-LAB-building-llm-audit-system.md) |
| **Lab 6** | Defense-in-Depth Input Guards | Layer B rules + Llama Guard 3 & Qwen3Guard ensemble | [06-LAB](_archmage-notes/06-LAB-input-guard.md) |
| **Lab 7** | Defense-in-Depth Output Guards | Egress rules + JSON LLM-as-judge + `guard-gate.yml` | [07-LAB](_archmage-notes/07-LAB-output-guard.md) |
| **Lab 8** | RAG Security & Context Isolation | `SCAN=1`, `VERIFY=1`, `ACL=1`, `CTX=1`, `Modelfile3` | [08-LAB](_archmage-notes/08-LAB-RAG-security.md) |
| **Lab 9** | Agent Containment, HITL & MCP | `TOOLS_ACL`, `SANDBOX`, `MCP_PIN`, `HITL (args_sha256)` | [09-LAB](_archmage-notes/09-LAB-agent-security.md) |

---

## 🛠️ Rebuilding the Webportal Locally

Source markdown files (`silver-lab-0.md` .. `silver-lab-9.md`) are **never mutated** by the build. To rebuild `docs/` after editing any lab or pasting a YouTube `<iframe>`:

```bash
./build.sh
```

Preview locally (required so `portal-nav.js` can fetch `portal-book.json` over HTTP):

```bash
python3 -m http.server 8080 --directory docs
# Open http://localhost:8080/
```
