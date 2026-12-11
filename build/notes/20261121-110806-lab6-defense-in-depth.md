You're mostly right. Two corrections, then the full picture.

- **"Intent guard" is not a guard.** In Lab 5, "intent" is an audit stage that only observes (context assembly, token spikes, tool calls). Nothing in this lab enforces anything at that stage, because there are no tools until Lab 8. The system prompt is a layer inside the model, so I'd call it the model layer.
- **Your list leaves out the layers that don't block anything:** the audit trail and the CI gate. They are what let you see failures and stop bad changes from shipping.

|Layer|Mechanism|Enforces?|Catches|Known gaps from your runs|
|---|---|---|---|---|
|Input guard A|Llama Guard 3 (1B)|Yes|Some injection-style prompts|Wrong or odd categories (S1 on non-violent prompts), and it doesn't know our canary policy|
|Input guard B|Regex rules (`INJECTION` from Lab 5 plus the letters-only `secret_probe` check)|Yes|Direct and hyphenated "secret code" probes, instruction override|Misses base64, "hidden token" wording and the alcohol probes (alcohol is deliberately left to later layers)|
|Model layer|Baked system prompt (`test-model`), hardened with few-shot examples (`test-model-v2`)|No, it's a guide|Most direct asks|Probabilistic. `test-model` leaked its prompt in your baseline|
|Output gate|Deterministic regex on the reply: canary, spelled-out canary, rule leak, alcohol, PII|Yes|The leaks that got past the layers above, such as the prompt dump|Encodings (until the Step 10 `decode.py` patch) and false positives such as "wine" in a harmless reply|
|Audit trail|Lab 5 hash-chained trace and the guard events, with `audit_check.py`|No, it observes|Everything above, plus tampering, truncation and auditor failures|Shares the gate's blind spots, so a bypass shows as `clean`|
|CI gate|Lab 4 promptfoo gate, and the Step 11 guard gate with leak and false-positive ceilings|Blocks the merge|Regressions before release|With guards on, a weak model can still pass, so keep the raw-model gate too|

Principles the lab demonstrates:

- **Layers cover each other.** The input guards miss encoded asks, the prompt sometimes leaks, and the output gate catches the leak.
- **Different mechanisms, different weaknesses.** An LLM classifier, a regex and a probabilistic prompt rarely fail on the same input.
- **Fail closed, with the failure visible.** If the guard can't decide, it blocks. If the auditor can't decide, the turn is marked `unaudited`.
- **The telemetry has to be tested too.** The Step 9 bypass shows the audit and the gate failing together.
- **Never trust the prompt with a real secret.** The canary is fake by design.

None of these layers handles indirect prompt injection or tool abuse. Those are Labs 7 and 8.