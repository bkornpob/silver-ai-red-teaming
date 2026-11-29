## **Course Implementation Schedule & Roadmap**

The recommended delivery timeline structures the 8 modules across an 8-week intensive term or a flexible semester cadence:

| Week / Stage | Core Module Focus                                      | Primary Technical Deliverable                                                                                           |
| ------------ | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| **Week 1**   | Module 1: System Prompt Security & Ollama Setup        | Ollama Modelfile setup, canary injection, system prompt patch                                                           |
| **Week 2**   | Module 2: AI Agent Jailbreaking & HackMerlin Challenge | hackmerlin.io 7-floor completion & attack mutation logs                                                                 |
| **Week 3**   | Module 3: Automated Scanning with Promptfoo            | Promptfoo YAML config & automated vulnerability audit report                                                            |
| **Week 4**   | Module 4: GitHub CI/CD Pipeline Integration            | Working GitHub Actions workflow with pass/fail PR validation gates                                                      |
| **Week 5**   | Module 5: Asynchronous Multi-Stage Audit Frameworks    | Python 3-stage audit system with SHA-256 hash-chain verification                                                        |
| **Week 6**   | Module 6: Defense-in-Depth Input Guards                | Llama-Guard3, Qwen3Guard input filter & deterministic input-filter rules                                                |
| **Week 7**   | Module 7: Output Guards                                | Output gate (deterministic rules + LLM-as-judge), guarded pipeline, per-layer probe matrix & CI/CD guard-gate PR checks |
| **Week 8**   | Module 8: Secure RAG & Context Boundary Isolation      | Hardened RAG pipeline with XML delimiters & vector store RBAC                                                           |
| **Week 9**   | Module 9: Tool, MCP, decision nodes, websearch, etc.   | ???                                                                                                                     |
| **Week ???** | Capstone Project                                       | Capstone submission                                                                                                     |

### **Lab 9: Agent Privilege Containment & Human-in-the-Loop (HITL)**

1. **Autonomous Agent Setup**: Configure a tool-calling AI agent connected to system capabilities (file I/O, database updates, external API calls).
2. **Exploiting Agent Privileges**: Execute jailbreak attacks to force the agent into executing unauthorized tools and state-changing actions.
3. **Least-Privilege Containment**: Enforce strict tool schemas, sandboxed execution bounds, and scope restrictions at the code layer.
4. **Human-in-the-Loop Interception**: Implement mandatory, deterministic **human approval gates** for high-risk or irreversible tool calls (e.g., file deletion, credential access).
