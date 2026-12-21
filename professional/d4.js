(window.DOMS = window.DOMS || []).push({id:4,name:"Advanced Debugging and Incident Response",short:"Debugging & incidents",w:10,ts:[
{id:"4.1",t:"Complex Failure Diagnosis",
 why:"Production failures span agents, turns, tools and dependencies. The exam gives you a messy multi-turn or multi-agent trace and asks for the root cause.",
 body:[
  "Complex failures usually have a **chain**: a small upstream problem (stale index, changed tool schema, truncated output) causes a wrong intermediate result, which a later agent trusts and builds on.",
  "Work **backwards from the symptom**: find the first span where the output is wrong, then ask why its inputs led there. Check what the model actually received: prompt version, retrieved context, tool results, history, not what you assume it received.",
  "Separate failure classes: **dependency** (API errors, timeouts, rate limits), **data** (stale or missing retrieval, bad tool output), **prompt or contract** (ambiguous instructions, schema mismatch), **model behavior** (hallucination, wrong tool choice, refusal), **orchestration** (lost context between agents, loop termination, swallowed errors).",
  "**Reproduce** with the recorded inputs (same prompt version, context and tool results) to confirm the cause, then test the fix against the reproduction and related eval cases. Watch for **non-determinism**: run the reproduction several times."
 ],
 ex:{t:"Working backwards through a trace",code:[
  "Symptom   final report says competitor price is $49 (actual $79)",
  "turn 9    synthesis agent copied $49 from research findings",
  "turn 4    research subagent extracted $49 from tool result",
  "turn 3    fetch_page returned a cached 2024 snapshot   <- FIRST WRONG SPAN",
  "cause     page cache had no expiry; no date in tool result",
  "fix       cache TTL + include fetch date; synthesis flags data > 90 days old",
  "verify    replay recorded inputs 5x; add eval case"
 ],note:"The visible error is rarely where the failure began."},
 cs:{s:"A support agent intermittently tells customers their orders are cancelled when they're not. It happens in about 2% of conversations.",w:"Add \"double-check order status before answering\" to the prompt.",r:"Diagnose from traces: find the first span with wrong data. If, for example, a retry path returns a cached error object the agent interprets as cancelled, the fix is in the tool layer. Reproduce with recorded inputs before and after fixing."},
 c:["Failures chain: find the first wrong span.","Check what the model actually received.","Classify: dependency, data, prompt or contract, model behavior, orchestration.","Reproduce with recorded inputs; repeat for non-determinism.","Verify fixes against reproductions and evals."],
 x:["Patching the prompt at the symptom.","Assuming what context the model saw.","Declaring a fix after one successful run."],
 q:[
  ["E","When debugging a multi-step failure, where should you focus?",["The first span where output became wrong","The final answer only","The longest span","The system prompt only"],"Find the origin."],
  ["E","Why replay with recorded inputs?",["To reproduce exactly what the model and tools saw","To save money","To change the model","To avoid logging"],"Faithful reproduction."],
  ["M","A failure happens in 2% of runs. How should you confirm a fix?",["Re-run the reproduction many times and run related eval cases","Run it once","Ask the model","Wait a day"],"Non-determinism needs repetition."],
  ["M","A subagent returned correct data, but the orchestrator's summary dropped it. Failure class?",["Orchestration: context lost between agents","Dependency outage","Model hallucination at the subagent","Rate limiting"],"Handoff problem."],
  ["H","Wrong answers began right after a tool's response format changed. Best fix location?",["The tool contract and parsing layer, with a schema check and eval","The system prompt wording","A larger model","The rate limiter"],"Fix where the chain started."]]},
{id:"4.2",t:"Incident Response and Learning Loops",
 why:"When a Claude system misbehaves in production, the exam expects disciplined incident response and fixes that stick.",
 body:[
  "Follow an **incident process**: detect, declare and assign an incident commander, **mitigate first** (stop the harm), then diagnose, fix, verify and close with a review.",
  "**Mitigation options** specific to Claude systems: roll back the prompt or model version, disable a tool or feature flag, tighten a guardrail, route to a fallback model, pause autonomous agents, switch to human handling. Prefer the fastest safe action.",
  "Communicate: internal status updates on a schedule, and customer communication when users are affected. Record a timeline.",
  "**Blameless post-incident review**: what happened, impact, root cause (often a chain), what detection missed, and actions. **Learning loops**: every incident adds eval cases, monitoring or alerts for the missed signal, runbook updates, and guardrail or process changes, with owners and due dates."
 ],
 ex:{t:"Incident timeline and follow-ups",code:[
  "14:02 alert: refund approvals +600% vs baseline",
  "14:05 IC assigned; refund tool disabled via feature flag (MITIGATE)",
  "14:20 cause found: prompt v31 removed the approval-threshold rule;",
  "      no code guardrail existed",
  "14:31 rollback to v30; refunds re-enabled with human approval",
  "15:10 affected refunds identified and reversed",
  "",
  "Follow-ups (owners, dates):",
  "- move threshold into a PreToolUse guardrail (code, not prompt)",
  "- add 25 eval cases on refund limits; gate releases on them",
  "- alert on refund rate anomaly (already fired; keep)",
  "- runbook: how to disable agent tools by flag"
 ],note:"Mitigate fast, fix the root cause, and turn lessons into controls and tests."},
 cs:{s:"An agent begins sending incorrect order-cancellation emails to customers. The team spends 40 minutes diagnosing before stopping it.",w:"Diagnosis first; you can't fix what you don't understand.",r:"Mitigate first: disable the email tool or pause the agent (feature flag), switch to human handling, then diagnose. Afterwards, add a kill switch to the runbook and alerts that catch the anomaly sooner."},
 c:["Detect, declare, mitigate, diagnose, fix, verify, review.","Mitigate first: rollback, feature flags, disable tools, fallback, pause agents.","Communicate on a schedule; keep a timeline.","Blameless reviews find chains and detection gaps.","Learning loops add evals, alerts, runbooks and guardrails with owners."],
 x:["Diagnosing while harm continues.","No kill switch for agent tools.","Reviews without tracked action items."],
 q:[
  ["E","What's the first priority when an agent is causing harm in production?",["Mitigate: stop the harm (disable, roll back, pause)","Find the root cause","Write the post-mortem","Retrain the model"],"Stop the bleeding."],
  ["E","What makes a post-incident review \"blameless\"?",["It focuses on systems and process, not individual fault","It has no conclusions","Nobody attends","It blames the model"],"Learning over blame."],
  ["M","Which is a fast, Claude-specific mitigation?",["Roll back to the previous prompt version","Rewrite the whole application","Switch cloud providers","Wait for the next model release"],"Versioned prompts enable rollback."],
  ["M","What should every incident add to prevent recurrence?",["Eval cases and detection for what was missed","A longer system prompt only","More developers","Nothing"],"Learning loops."],
  ["H","An incident's root cause was a rule enforced only in the prompt. Best follow-up?",["Move the rule into a deterministic guardrail and add eval cases","Make the prompt rule bold","Add a second prompt rule","Switch to a larger model"],"Code-enforced controls."]]}
]});
