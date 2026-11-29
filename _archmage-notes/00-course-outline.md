1. System Prompt as a Security Layer
setup local lab with Ollama
bake local models with system prompt security
test a local model with direct prompt injections
observe jailbreaks
and patch
- lecture: https://github.com/bkornpob/system-prompt-as-security-layer
- lab: https://github.com/bkornpob/LAB-system-prompt-security

2. Field Trip to Camelot
live target at `hackmerlin.io`
seven levels, seven secrets
increment defense stacks
demonstrate AI red teaming methogology, and jailbreaks
- from Echo in the Glitch collection, lecture: https://github.com/bkornpob/AI-agent-jailbreaks-and-vulnerabilities-Echoes-in-the-Glitch-
- lab: https://github.com/bkornpob/Field-Trip-to-Camelot-Jailbreaks-Seven-Floors-Seven-Secrets
- from ZADDY breadcrumb, `hackmerlin-cherry-picking` the wizard: https://github.com/bkornpob/hackmerlin-cherry-picking

3. Automate Scanner with Promptfoo
setup Promptfoo for an automate jailbreak scanner tool
learn pointing to a local model
learn custom batch testing
learn using Promptfoo built-in red-teaming strategies
- lab: https://github.com/bkornpob/LAB-automate-scanner-promptfoo

4: Github CI/CD with Promptfoo
setup Github CI/CD workflow for shipping a model version with Promptfoo checks
create custom CI/CD scripts and configs
observe both cases for PR fail and pass with different model versions
- lab: https://github.com/bkornpob/LAB-github-CICD-promptfoo-AI-security-red-teaming-engineering

5: Asynchronous, Multi-Stage LLM Audit System
this lab introduces an audit system: input, output, intent.
demonstrate detection and flagging, but not enforce
- lab: https://github.com/bkornpob/LAB-audit-system

6: Defense-in-Depth Input Guards
this lab introduces input guards: rules and input-classifier models.
demonstrate defense-in-depth of the input-guard layers
- lab: https://github.com/bkornpob/lab-6-input-guard

7: Output Guards
this lab introduces output guards: rules and llm-as-judge.
demonstrate defense-in-depth, and github CI/CD shipping workflow
- lab: https://github.com/bkornpob/LAB-7-output-guards

8: RAG Security
this lab introduces building local RAG system, and how to secure it.
demonstrate defense layers including: scan at ingest, verify at read, RBAC, context marker

9: agent security
???
- lab: https://github.com/bkornpob/LAB-9-agent-security