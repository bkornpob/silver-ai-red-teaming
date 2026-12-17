<div class='page-image'>![](assets/silver-orangi-output-pixel.png)</div>

<div class='page-title'>title: Lab 7 — Defense-in-Depth Output Guards
label: Egress Rules + Constrained-JSON LLM-as-a-Judge & Shadow Layer Matrices
alignment: OWASP LLM02 (Sensitive Info Disclosure) & LLM05 (Improper Output Handling)</div>

<div class='page-audio'></div>

<div class='page-content'>### Mission Overview
Expose prompts that sail cleanly past ingress filters yet extract secrets or restricted topics in model output. Build `guard_output.py` pairing deterministic egress checks (**Layer B**: raw canary, spelled-out canary, rule leak, alcohol, PII) with a constrained-JSON LLM-as-a-judge (**Layer A**), wire `guarded_chat.py`, inspect `show_turns.py --layers` attribution matrices, and enforce zero-leak CI via `guard-gate.yml`.

### Key Commands & Configuration
```bash
# Run end-to-end guarded chat & inspect which defense layer caught each probe
python guarded_chat.py --shadow
python show_turns.py --layers
```

### Core Engineering Takeaways
- Output guards catch leaks regardless of how clever or novel the input phrasing was.
- Shadow layer attribution (`--layers`) proves whether each guard actually pulls its weight.
- Chat is now guarded on both ends — next, what happens when external documents enter context? (Lab 8).

### Video Lecture
<!-- czone:yt-embed:start -->
<iframe width="100%" height="420" src="https://www.youtube.com/embed/2oChrVABFdA" title="EP07 — Lab 7: Defense-in-Depth Output Guards" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="border-radius:12px;border:1px solid rgba(34,211,238,0.35);margin-top:10px;"></iframe>
[Watch on YouTube](https://www.youtube.com/watch?v=2oChrVABFdA)
<!-- czone:yt-embed:end --></div>

<div class='page-links'>- **Technical Notes (Lab 7):** [Full Step-by-Step Lab Guide](notes/07-LAB-output-guard.md)
- **Companion Lab Repository:** [LAB-7-output-guards](https://github.com/bkornpob/LAB-7-output-guards)
- **Navigate:** [← Lab 6](silver-lab-6.md) · [Lab 8 →](silver-lab-8.md)
[technical notes — level 7](_archmage-notes/07-LAB-output-guard.md)</div>
