(window.DOMS = window.DOMS || []).push({id:3,name:"Observability and Production Monitoring",short:"Observability",w:12,ts:[
{id:"3.1",t:"Telemetry and Instrumentation",
 why:"You can't operate what you can't see. Know what to record for each model call, tool call and agent run.",
 body:[
  "Instrument every **model call** with: request ID, model and version, prompt or template version, input and output token counts (including cache reads and writes), latency (time to first token and total), `stop_reason`, errors and retries, and cost.",
  "Instrument **tool calls** (name, arguments summary, duration, success or error category) and **agent runs** (task ID, number of turns, total tokens, outcome). Link them with **distributed tracing**: one trace per user request or task, spans for each call, so you can follow a request across agents and services. OpenTelemetry-style traces are the common standard.",
  "Attach **business context**: tenant, feature, experiment arm. That lets you slice cost and quality by what matters.",
  "Handle **sensitive data**: redact or hash personal data in logs, sample full payloads only where policy allows, and set retention limits. Telemetry must not become a data leak."
 ],
 ex:{t:"A span for one model call (illustrative)",code:[
  "{",
  "  \"trace_id\": \"t-9c1e\", \"span\": \"llm.call\", \"parent\": \"agent.turn.3\",",
  "  \"model\": \"<pinned-version>\", \"prompt_version\": \"support-v31\",",
  "  \"tokens\": {\"input\": 4210, \"cache_read\": 3900, \"output\": 312},",
  "  \"latency_ms\": {\"ttft\": 640, \"total\": 2890},",
  "  \"stop_reason\": \"tool_use\", \"retries\": 0, \"cost_usd\": 0.0041,",
  "  \"tenant\": \"acme\", \"feature\": \"refund-assist\",",
  "  \"payload\": \"redacted\"",
  "}"
 ],note:"Enough to answer: what ran, which version, how long, how much, and how it ended."},
 cs:{s:"Costs doubled last week. The team logs only \"request succeeded/failed\" and can't tell which feature or prompt caused it.",w:"Add more servers to the logging cluster.",r:"Instrument properly: per-call tokens (including cache), model and prompt versions, feature and tenant tags, and traces linking agent turns. Then slice cost by feature and version to find the change."},
 c:["Per call: versions, tokens incl. cache, latency (TTFT, total), stop_reason, errors, cost.","Per tool and agent run: name, duration, outcome, turns.","Distributed traces link everything for one request.","Business tags enable slicing.","Redact sensitive data; set retention."],
 x:["Logging success or failure only.","No prompt version in telemetry.","Full personal data in logs."],
 q:[
  ["E","Which field helps you link a regression to a specific prompt change?",["Prompt or template version","User's browser","Server hostname only","Time zone"],"Version every call."],
  ["E","What does time to first token (TTFT) measure?",["How long until streaming output starts","Total cost","Number of retries","Context window size"],"Perceived responsiveness."],
  ["M","Why use distributed tracing in a multi-agent system?",["To follow one request across agents, tools and services","To encrypt traffic","To raise rate limits","To cache prompts"],"End-to-end visibility."],
  ["M","Why record cache read tokens separately?",["To verify caching works and compute true cost","Because they're free","To debug streaming","They're required for billing disputes only"],"Cache effectiveness and cost."],
  ["H","Telemetry includes full customer messages. What's the right approach?",["Redact or hash personal data, sample payloads only where allowed, and limit retention","Keep everything forever for debugging","Disable all logging","Store it in the system prompt"],"Observability without leaks."]]},
{id:"3.2",t:"Production Monitoring and Alerting",
 why:"Monitoring turns telemetry into signals. The exam asks which metrics and alerts catch real problems without alert fatigue.",
 body:[
  "Monitor **four families**. **Reliability**: error rate by class (429, 529, 5xx, timeouts), retry rate. **Latency**: p50, p95, p99 for TTFT and total. **Cost**: tokens and cost per request, per feature, per tenant; cache hit rate. **Quality and behavior**: eval scores on sampled traffic, refusal rate, `max_tokens` truncation rate, tool error rate, agent turns per task, escalation rate, user feedback.",
  "Alert on **symptoms tied to SLOs** (error budget burn rate, p95 latency breach) and on **anomalies** (sudden jumps in cost per request, refusal rate, turns per task, a tool's call volume). Route each alert to an owner with a runbook.",
  "Avoid **alert fatigue**: few, actionable alerts; use dashboards for everything else. Every alert should answer \"what do I do now?\"",
  "Watch **releases**: compare metrics between old and new prompt or model versions during canaries, and alert on regressions."
 ],
 ex:{t:"Alert set for a Claude service",code:[
  "PAGE    error-budget burn > 10x for 15 min           -> runbook: failover",
  "PAGE    p95 total latency > 8s for 10 min           -> runbook: shed load",
  "TICKET  cost per request +40% vs 7-day baseline     -> check prompt/model diff",
  "TICKET  max_tokens truncation rate > 2%             -> review output budgets",
  "TICKET  refusal rate doubled after release v32      -> compare canary vs control",
  "TICKET  avg agent turns per task +50%                -> inspect loops/tool errors",
  "DASH    cache hit rate, tokens by feature, judge scores on sampled traffic"
 ],note:"Page for user-facing SLO breaches; ticket for anomalies; dashboard the rest."},
 cs:{s:"On-call receives 300 alerts a day, mostly single slow requests. A real outage went unnoticed for an hour.",w:"Hire more on-call engineers.",r:"Reduce to SLO-based, actionable alerts (burn rates, sustained p95 breaches) with runbooks, and move single-event noise to dashboards. Alert fatigue hides real incidents."},
 c:["Monitor reliability, latency, cost and quality and behavior.","Claude-specific signals: refusals, truncation, turns per task, tool errors, cache hits.","Alert on SLO burn and anomalies, with owners and runbooks.","Avoid alert fatigue.","Compare versions during releases."],
 x:["Alerts on single events.","Monitoring only uptime, not quality.","Alerts without runbooks."],
 q:[
  ["E","Which metric indicates outputs being cut off?",["Rate of stop_reason max_tokens","Cache hit rate","Request count","Number of tenants"],"Truncation rate."],
  ["E","Why alert on error-budget burn rate rather than single errors?",["It reflects sustained user impact and avoids noise","Single errors never matter","It's cheaper to compute","The API requires it"],"Actionable alerts."],
  ["M","After a prompt release, the refusal rate doubles. What monitoring practice catches this early?",["Comparing canary vs control metrics on release","Weekly cost reports","Uptime checks","Manual spot checks once a month"],"Release monitoring."],
  ["M","Average agent turns per task jumped 50% overnight. Likely signal of?",["Loops, tool errors or unclear tool results causing extra iterations","Better quality","Lower costs","Network latency only"],"Behavioral anomaly."],
  ["H","How should quality be monitored in production when no labels exist?",["Run calibrated LLM-judge or rule checks on sampled traffic, plus user feedback signals","Assume quality equals uptime","Only use offline evals before release","Ask users to rate every answer"],"Online quality measurement."]]},
{id:"3.3",t:"Trace Analysis at Scale",
 why:"With millions of traces, you can't read them one by one. Know how to cluster, filter and sample to find patterns.",
 body:[
  "At scale, analysis starts with **aggregation**: group traces by outcome (success, error, escalation), by attributes (feature, prompt version, tool, tenant), and by behavior (turn count, tools used, stop reason). Look for segments where failure rates or costs differ.",
  "Find **long tails**: the 1% of tasks with 40 turns, the tenant with ten times the cost, the tool with a high error rate. They often explain most of the problem.",
  "Use **sampling** strategically: random samples for unbiased quality estimates; targeted samples (errors, low judge scores, negative feedback, outliers) for diagnosis. Read a handful of representative traces in depth once a pattern is found.",
  "Use models to help: **classify or cluster** failure transcripts (\"wrong tool\", \"missing context\", \"hallucinated policy\") with a calibrated classifier, then quantify each category and prioritize fixes by impact."
 ],
 ex:{t:"From 2M traces to a prioritized fix list",code:[
  "1 Filter: outcome = escalated OR judge_score < 3   -> 38,000 traces",
  "2 Group by prompt_version x tool                   -> v31 x search_kb stands out",
  "3 Cluster failure transcripts (LLM classifier, spot-checked)",
  "    no_relevant_doc_retrieved   46%",
  "    wrong_tool_selected         21%",
  "    policy_misstated            18%",
  "4 Read 20 traces per top cluster",
  "5 Fix #1: retrieval filter bug in v31 -> expected to resolve ~46%"
 ],note:"Aggregate, segment, cluster, then read: data finds the pattern, reading confirms it."},
 cs:{s:"Leadership asks why customer satisfaction dropped. An engineer starts reading random transcripts one by one.",w:"Keep reading until a pattern appears.",r:"Aggregate first: segment traces by version, feature, tool and outcome; find where scores dropped; cluster failing transcripts by cause; then read representative examples to confirm. Random reading doesn't scale."},
 c:["Aggregate and segment by outcome, attributes and behavior.","Hunt long tails and outliers.","Random samples for estimates; targeted samples for diagnosis.","Cluster failures with a checked classifier; prioritize by impact.","Read representative traces to confirm."],
 x:["Reading random traces without aggregation.","Estimating overall quality from error-only samples.","Trusting an unchecked failure classifier."],
 q:[
  ["E","What's the first step in analyzing millions of traces?",["Aggregate and segment by outcome and attributes","Read them in order","Delete old ones","Ask the model for a summary of all of them"],"Data before reading."],
  ["E","Which sample gives an unbiased quality estimate?",["A random sample of traffic","Only traces with errors","Only negative feedback","The longest traces"],"Random for estimation."],
  ["M","Why look at the long tail of turn counts?",["A small share of runaway tasks can drive much of the cost and failures","It's always noise","They have the best quality","They're easiest to fix"],"Outliers matter."],
  ["M","How should an LLM-based failure classifier be trusted?",["After spot-checking its labels against human review","Immediately, since it's an LLM","Never","Only on weekends"],"Validate the classifier."],
  ["H","Failures cluster under one prompt version and one tool. Next step?",["Read representative traces from that segment to confirm the cause, then fix and verify","Roll back every prompt ever written","Switch models","Add more logging only"],"Confirm, then fix."]]}
]});
