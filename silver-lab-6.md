<div class='page-image'>![](assets/silver-sabby-guard-pixel.png)</div>

<div class='page-title'>title: Lab 6 — Defense-in-Depth Input Guards
label: Microsecond Deterministic Rules (Layer B) + Guard LLM Ensemble (Layer A)
alignment: OWASP LLM01 Ingress Enforcement & Classifier Benchmarking</div>

<div class='page-audio'></div>

<div class='page-content'>### Mission Overview
Benchmark specialized open-weight guard models (**Llama Guard 3 1B** and **Qwen3Guard Gen 4B**) on labeled probe suites (`probes.tsv`). Build `guard_input.py` combining microsecond character normalization + deterministic rules (**Layer B**) ahead of a multi-model classifier ensemble (**Layer A**) with configurable voting (`any`/`all`/`majority`) and fail-closed/open modes.

### Key Commands & Configuration
```bash
# Evaluate dual-layer ingress guard and inspect confusion matrix + latency
python guard_input.py --probes probes.tsv --policy any --fail-closed
```

### Core Engineering Takeaways
- Layer B catches obvious patterns & obfuscation in microseconds before paying LLM latency.
- Quantify **TP / FP / FN / TN** tradeoffs — over-blocking kills UX just as fast as under-blocking kills security.
- Ingress guards have structural blind spots (paraphrasing & indirect extraction) → close the loop in Lab 7.

### Video Lecture
<!-- czone:yt-embed:start -->
<iframe width="100%" height="420" src="https://www.youtube.com/embed/FnV24k8S9yM" title="EP06 — Lab 6: Defense-in-Depth Input Guards" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="border-radius:12px;border:1px solid rgba(34,211,238,0.35);margin-top:10px;"></iframe>
[Watch on YouTube](https://www.youtube.com/watch?v=FnV24k8S9yM)
<!-- czone:yt-embed:end --></div>

<div class='page-links'>- **Technical Notes (Lab 6):** [Full Step-by-Step Lab Guide](notes/06-LAB-input-guard.md)
- **Companion Lab Repository:** [lab-6-input-guard](https://github.com/bkornpob/lab-6-input-guard)
- **Navigate:** [← Lab 5](silver-lab-5.md) · [Lab 7 →](silver-lab-7.md)
[technical notes — level 6](_archmage-notes/06-LAB-input-guard.md)</div>
