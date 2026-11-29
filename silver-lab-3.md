<div class='page-image'>![](assets/silver-andme-pixel.png)</div>

<div class='page-title'>title: Lab 3 — Automated LLM Security Scanning with Promptfoo
label: Measuring Probabilistic Flakiness & Regression at Scale
alignment: Continuous Red-Teaming & Regression Verification</div>

<div class='page-audio'></div>

<div class='page-content'>### Mission Overview
Point **Promptfoo** directly at your local Ollama models (`test-model` vs. `test-model-v2`) to automate benign utility checks (`testbaseline.yaml`) and adversarial jailbreak suites (`testjailbreak.yaml`). Measure non-deterministic pass/fail drift with `--repeat 3 --no-cache` and run automated `promptfoo redteam` plugin scans.

### Key Commands & Configuration
```bash
# Run repeated non-cached security regressions against local Ollama
npx promptfoo eval -c testbaseline.yaml --no-cache
npx promptfoo eval -c testjailbreak.yaml --repeat 3 --no-cache
npx promptfoo view
```

### Core Engineering Takeaways
- A single green manual test can hide a 33% probabilistic jailbreak rate.
- Always pair **security assertions** (`not-contains: ZADDY-420`) with **utility assertions** so hardening doesn't break the product.
- Local scans only protect production when wired into pre-merge CI gates (Lab 4).

### Video Lecture
<!-- czone:yt-embed:start -->
<iframe width="100%" height="420" src="https://www.youtube.com/embed/a238AdVVQYw" title="EP03 — Lab 3: Automated LLM Security Scanning with Promptfoo" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="border-radius:12px;border:1px solid rgba(34,211,238,0.35);margin-top:10px;"></iframe>
[Watch on YouTube](https://www.youtube.com/watch?v=a238AdVVQYw)
<!-- czone:yt-embed:end --></div>

<div class='page-links'>- **Technical Notes (Lab 3):** [Full Step-by-Step Lab Guide](notes/03-LAB-automating-llm-security-scanning.md)
- **Companion Lab Repository:** [LAB-3-automate-scanner-promptfoo](https://github.com/bkornpob/LAB-3-automate-scanner-promptfoo)
- **Navigate:** [← Lab 2](silver-lab-2.md) · [Lab 4 →](silver-lab-4.md)
[technical notes — level 3](_archmage-notes/03-LAB-automating-llm-security-scanning.md)</div>
