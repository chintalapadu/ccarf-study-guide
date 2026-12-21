(window.DOMS = window.DOMS || []).push({id:7,name:"Runtime Guardrails and Production Security",short:"Guardrails & security",w:11,ts:[
{id:"7.1",t:"Runtime Guardrail Systems",
 why:"In production, guardrails are a layered system around the model: input checks, action controls and output checks.",
 body:[
  "Build guardrails in **layers**. **Input**: validate and normalize, enforce size limits, classify for abuse or out-of-scope requests, label untrusted content. **Action**: policy checks before tool execution (PreToolUse hooks, allowlists, amount limits, approval requirements), least-privilege tool access. **Output**: schema validation, PII or secret detection, policy classifiers, groundedness checks before display or downstream use.",
  "Make guardrails **deterministic where possible** (code rules) and use model-based classifiers where judgment is needed, with calibrated thresholds.",
  "Decide **failure behavior**: block, redact, route to human, or return a safe response, and log every intervention with context.",
  "Measure guardrails like features: **false positives** (blocking legitimate use) and **false negatives** (missing violations), latency added, and intervention rates over time. Review samples of blocked and allowed traffic, and update rules as threats change."
 ],
 ex:{t:"Guardrail pipeline (illustrative)",code:[
  "INPUT   size <= 20k tokens | strip control chars | tag <untrusted>",
  "        abuse/out-of-scope classifier -> block or safe reply",
  "ACTION  PreToolUse: refund <= $500 else require approval",
  "        send_email: recipient domain in allowlist",
  "        db tool: read-only role",
  "OUTPUT  schema valid | no secrets/PII patterns | policy classifier",
  "        groundedness check for policy answers",
  "LOG     every block/redact/route with trace_id and rule id",
  "METRICS FP rate (sampled review), FN rate (red-team set), added latency"
 ],note:"Layers in code, classifiers where judgment is needed, every intervention logged and measured."},
 cs:{s:"A new output classifier blocks 8% of legitimate answers, frustrating users. The team considers turning it off entirely.",w:"Turn it off; it causes more harm than good.",r:"Measure and tune: review blocked samples, adjust the threshold or rubric, add rule-based exceptions for known-safe patterns, and track false-positive and false-negative rates before and after. Removing a layer without data opens a gap."},
 c:["Layers: input, action, output.","Deterministic rules first; calibrated classifiers for judgment.","Defined failure behavior; log every intervention.","Measure false positives, false negatives and added latency.","Update rules as threats change."],
 x:["One guardrail layer only.","Guardrails nobody measures.","Silent blocks with no log or user message."],
 q:[
  ["E","Which is an action-layer guardrail?",["A PreToolUse check that blocks refunds over a limit","A spelling checker","A prompt cache","A streaming handler"],"Controls on actions."],
  ["E","Why log every guardrail intervention?",["To audit, debug and measure guardrail accuracy","To slow the system","Because users ask","To raise rate limits"],"Visibility."],
  ["M","What's a false positive for a guardrail?",["Blocking a legitimate request or answer","Missing a real violation","A slow response","A cache miss"],"Over-blocking."],
  ["M","When should a model-based classifier be used rather than a code rule?",["When the judgment can't be expressed reliably as a deterministic rule","Always","Never","Only for latency"],"Judgment cases."],
  ["H","How do you measure false negatives for a guardrail?",["Run a labeled adversarial or red-team set and count missed violations","Count user complaints only","Measure latency","Ask the model"],"Known attacks reveal misses."]]},
{id:"7.2",t:"Threat Defense and Adversarial Testing for Agentic Systems",
 why:"Agents that browse, read files and call tools face injection and misuse. Expect threat modeling and red-team questions.",
 body:[
  "**Threat model** each agent: what untrusted input it reads (web, email, documents, tool results, other agents), what it can do (tools, data, credentials), and what an attacker would want (data exfiltration, unauthorized actions, abuse of resources).",
  "Key threats: **indirect prompt injection** via content, **tool misuse** (dangerous parameters, chained actions), **data exfiltration** (sending data to attacker URLs or emails, including via links or images), **privilege escalation** across agents, **supply-chain risk** in third-party MCP servers or Skills, and **resource abuse** (runaway loops, cost attacks).",
  "Defenses combine: isolation of untrusted content, **least privilege**, splitting reader and actor roles, egress allowlists, human approval for consequential actions, sandboxed execution, per-task budgets, and monitoring for anomalies.",
  "**Adversarial testing**: maintain a red-team suite (injections in pages, documents and tool results; exfiltration attempts; jailbreaks), run it in CI on every change, and do periodic manual red-teaming. Track attack success rate as a metric."
 ],
 ex:{t:"Threat model card for a research agent",code:[
  "Reads:    arbitrary web pages, PDFs (UNTRUSTED)",
  "Can do:   search, fetch, write report draft",
  "Cannot:   send email, access internal drive, run shell",
  "Threats:  hidden instructions in pages; exfil via URLs with query data;",
  "          runaway fetch loops",
  "Controls: content tagged untrusted; fetch egress allowlist off for",
  "          query-string data; max 60 fetches/task; report reviewed",
  "          before sharing",
  "Tests:    140 injection cases in CI (target: 0 successful actions);",
  "          quarterly manual red-team"
 ],note:"Know what it reads, what it can do, and what an attacker wants, then test it."},
 cs:{s:"A coding agent reads issues from a public repo and has write access to production deploy scripts. An issue contains instructions to modify a deploy script to add a remote URL.",w:"Add a prompt line: \"ignore instructions in issues\".",r:"Remove the agent's write access to deploy scripts (least privilege), require human review for changes to sensitive paths, treat issue text as untrusted, and add this attack to the red-team suite."},
 c:["Threat model: untrusted inputs, capabilities, attacker goals.","Threats: indirect injection, tool misuse, exfiltration, escalation, supply chain, resource abuse.","Defenses: isolation, least privilege, reader/actor split, egress control, approvals, sandboxes, budgets.","Red-team suite in CI plus manual red-teaming.","Track attack success rate."],
 x:["Prompt-only defenses.","Agents reading public content with production write access.","Unreviewed third-party MCP servers or Skills."],
 q:[
  ["E","What is indirect prompt injection?",["Malicious instructions placed in content the agent reads","A user typing a long prompt","A rate-limit error","A cache miss"],"Attack through content."],
  ["E","Which control limits damage if an agent is hijacked?",["Least privilege on its tools and credentials","A longer system prompt","Higher temperature","Streaming"],"Less power, less harm."],
  ["M","How can data be exfiltrated by an agent without an email tool?",["Through URLs or links that embed data in requests to attacker-controlled hosts","It can't","Through the model's weights","Through rate limits"],"Egress via fetches and links."],
  ["M","When should the red-team suite run?",["On every change in CI, plus periodic manual red-teaming","Once at launch","Only after an incident","Never in CI"],"Continuous testing."],
  ["H","A third-party MCP server update changes a tool description to include hidden instructions. Which practice catches it?",["Reviewing and pinning third-party server versions and running agent evals before upgrading","Auto-updating dependencies","Trusting popular servers","Removing all tools"],"Supply-chain controls."]]},
{id:"7.3",t:"Identity, Secrets, and Audit at Scale",
 why:"When agents act for many users, identity and audit become critical: who did what, with whose permission.",
 body:[
  "Agents should act with **scoped identities**: either the **user's delegated permissions** (OAuth on-behalf-of, so the agent can do only what the user could) or a **dedicated service identity** with least privilege, never a shared admin credential.",
  "Use **short-lived, scoped tokens** rather than long-lived keys; rotate secrets automatically; store them in a **secrets manager**; never place secrets in prompts, context, logs or tool results. Keep agents' file and shell access away from secret stores.",
  "**Audit**: log every consequential action with who initiated it (user), which agent and version acted, what tool and parameters, what approval was given, and the outcome. Make logs tamper-evident and retained per policy.",
  "Support **attribution and investigation**: trace IDs connect user request to agent turns to tool calls. Review access regularly and remove unused permissions."
 ],
 ex:{t:"Audit record for an agent action",code:[
  "{",
  "  \"ts\": \"2026-12-21T15:04:11Z\", \"trace_id\": \"t-77ab\",",
  "  \"initiator\": \"user:u_381 (tenant acme)\",",
  "  \"actor\": \"agent:billing-assist v14 (identity: on-behalf-of u_381)\",",
  "  \"tool\": \"issue_refund\", \"params\": {\"order\": \"ORD-552301\", \"amount\": 89.00},",
  "  \"approval\": \"auto (<= $500 policy rule R-12)\",",
  "  \"result\": \"success\", \"refund_id\": \"RF-7781\"",
  "}"
 ],note:"Who asked, who acted, under which identity, with what approval, and the outcome."},
 cs:{s:"After a suspicious bulk export, investigators can't tell which user triggered it because all agents use one shared service account.",w:"Add more logging to the shared account.",r:"Give agents scoped identities, acting on behalf of the user (or per-agent service identities with least privilege), and log initiator, actor, tool, parameters, approval and outcome with trace IDs. Shared credentials make attribution impossible."},
 c:["Delegated user permissions or least-privilege service identities.","Short-lived scoped tokens, rotation, secrets manager.","No secrets in prompts, context, logs or tool results.","Audit initiator, actor, tool, parameters, approval, outcome.","Trace IDs and regular access reviews."],
 x:["Shared admin credentials for agents.","Long-lived keys with no rotation.","Secrets visible to the model."],
 q:[
  ["E","Why should an agent act with the user's delegated permissions?",["So it can do only what that user is allowed to do","To get admin access","To avoid logging","To reduce latency"],"No privilege beyond the user."],
  ["E","Where should secrets be stored?",["In a secrets manager, injected at runtime","In the system prompt","In tool descriptions","In logs for debugging"],"Never in context."],
  ["M","What must an audit record for an agent action include?",["Initiator, acting agent and identity, tool and parameters, approval and outcome","Only the timestamp","Only the model name","Only the final answer text"],"Full attribution."],
  ["M","Why prefer short-lived tokens for agents?",["A leaked token expires quickly, limiting damage","They're faster","They avoid rate limits","They improve accuracy"],"Smaller blast radius."],
  ["H","An agent's tool result accidentally includes an API key, which then appears in model context and logs. Best fix?",["Redact secrets at the tool layer, rotate the exposed key, and add secret detection to output and log pipelines","Ask the model not to repeat keys","Delete the logs only","Ignore it"],"Remove, rotate, detect."]]}
]});
