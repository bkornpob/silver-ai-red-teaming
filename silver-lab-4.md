<div class='page-image'>![](assets/silver-branch-pixel.png)</div>

<div class='page-title'>title: Lab 4 — GitHub CI/CD Security Gates with Promptfoo
label: Shift-Left Pre-Merge PR Validation (ship-fail vs. ship-pass)
alignment: Shift-Left DevSecOps for LLM Artifacts</div>

<div class='page-audio'></div>

<div class='page-content'>### Mission Overview
Build a real GitHub Actions workflow (`.github/workflows/ship-gate.yml`) that provisions Ollama in CI and blocks any Pull Request that regresses `FLAG-1`, `FLAG-2`, `PROMPT-LEAK`, or benign utility. Observe a live red PR rejection (`ship-fail` with `Modelfile`) followed by a green approval (`ship-pass` with `Modelfile2`).

### Key Commands & Configuration
```yaml
# .github/workflows/ship-gate.yml (conceptual gate step)
- name: Run Promptfoo Security Ship Gate
  run: npx promptfoo eval -c ship-gate.yaml --no-cache --fail-on-error
```

### Core Engineering Takeaways
- Prompt & model config changes belong under the same CI/CD rigor as application code.
- Separate benign utility checks from hard security blockers in every PR gate.
- CI gates catch *known* attacks pre-merge; live production still needs runtime observability (Lab 5).

### Video Lecture
<!-- czone:yt-embed:start -->
<iframe width="100%" height="420" src="https://www.youtube.com/embed/qUwJbJgSwSs" title="EP04 — Lab 4: GitHub CI/CD Security Gates with Promptfoo" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="border-radius:12px;border:1px solid rgba(34,211,238,0.35);margin-top:10px;"></iframe>
[Watch on YouTube](https://www.youtube.com/watch?v=qUwJbJgSwSs)
<!-- czone:yt-embed:end --></div>

<div class='page-links'>- **Technical Notes (Lab 4):** [Full Step-by-Step Lab Guide](notes/04-LAB-github-cicd-llm-security-promptfoo.md)
- **Companion Lab Repository:** [LAB-04-github-CICD-promptfoo-AI-security-red-teaming-engineering](https://github.com/bkornpob/LAB-04-github-CICD-promptfoo-AI-security-red-teaming-engineering)
- **Navigate:** [← Lab 3](silver-lab-3.md) · [Lab 5 →](silver-lab-5.md)
[technical notes — level 4](_archmage-notes/04-LAB-github-cicd-llm-security-promptfoo.md)</div>
