(window.DOMS = window.DOMS || []).push({id:6,name:"Cost and Latency Optimization at Scale",short:"Cost & latency",w:8,ts:[
{id:"6.1",t:"Cost Architecture at Scale",
 why:"At scale, cost is designed, not just trimmed. Expect questions on unit economics, attribution and choosing the right lever.",
 body:[
  "Start with **unit economics**: cost per task (not per call), equal to calls per task times tokens per call times price, and compare with the value per task. Agents multiply calls, so turns per task is often the biggest lever.",
  "**Attribute** cost by feature, tenant, prompt version and model so you know who and what drives spend. Set **budgets** and alerts per feature or tenant, and per-task caps (max turns, max tokens) for agents.",
  "Levers. **Prompt caching** for stable prefixes (design prompts so the stable part comes first). **Batches** for offline work (about half price). **Model routing**: smaller models for easy cases, escalate the hard ones. **Output budgets**: concise formats, `max_tokens`. **Context hygiene**: trim tool results, summarize history. **Fewer agent turns**: better tool design and loop termination. **Avoid duplicated work**: cache deterministic results.",
  "Always measure **cost and quality together**: a cheaper design that fails evals isn't cheaper per successful task."
 ],
 ex:{t:"Cost per successful task",code:[
  "Design A: capable model, no caching",
  "  9 calls/task x 14k tokens x price -> $0.21/task, success 94% -> $0.223/success",
  "",
  "Design B: router + caching + trimmed tool output",
  "  6 calls/task x 6k tokens, 70% cached -> $0.06/task, success 93% -> $0.065/success",
  "",
  "Design C: smallest model everywhere",
  "  12 calls/task (more retries/loops) -> $0.05/task, success 71% -> $0.070/success",
  "",
  "Pick B. Budgets: $0.10/task cap, alert at +25% vs baseline per feature"
 ],note:"Compare cost per successful task, not per call."},
 cs:{s:"Finance asks to cut AI spend 50%. The team proposes switching everything to the smallest model.",w:"Do it; the smallest model is cheapest per token.",r:"First attribute cost (which features, prompts, turns), then apply targeted levers (caching, batching, routing, trimming, fewer turns), and compare cost per successful task with evals. Downsizing everything can raise retries and failures."},
 c:["Unit economics: cost per successful task.","Attribute by feature, tenant, version, model; budgets and caps.","Levers: caching, batching, routing, output budgets, context hygiene, fewer turns.","Measure cost and quality together."],
 x:["Optimizing price per token while turns explode.","No cost attribution.","Cuts that silently reduce success rates."],
 q:[
  ["E","What is the most meaningful cost metric for an agent product?",["Cost per successful task","Price per million tokens","Monthly invoice total only","Cost per developer"],"Value-aligned."],
  ["E","Which lever cuts cost for offline bulk processing?",["The Batches API","Streaming","Higher temperature","Longer prompts"],"About half price."],
  ["M","An agent's cost grew while per-call tokens stayed flat. What likely changed?",["Calls (turns) per task increased","Price per token fell","Caching improved","Output budgets shrank"],"Turns multiply cost."],
  ["M","Why attribute cost by feature and tenant?",["To find what drives spend and set targeted budgets","Because invoices require it","To enable caching","To reduce latency"],"Know your drivers."],
  ["H","Design X is 30% cheaper per call but success drops from 93% to 80%. Assessment?",["Compare cost per successful task (and user impact); X may be worse","X is always better","Quality doesn't affect cost","Average the two"],"Failures cost too."]]},
{id:"6.2",t:"Latency Engineering",
 why:"Users feel latency first. Know which techniques cut time to first token and total time, and their trade-offs.",
 body:[
  "Measure **time to first token (TTFT)** and **total latency**, at p50, p95 and p99. Perceived speed depends mostly on TTFT for streamed answers; total time matters for agent steps and backend calls.",
  "Levers. **Streaming** shows output as it's generated, improving perceived latency. **Prompt caching** reduces processing time for long, stable prefixes. **Smaller or faster models** for latency-critical steps. **Shorter outputs** (tighter formats, lower `max_tokens`). **Less or no extended thinking** where it isn't needed. **Parallelize** independent calls and tool executions. **Reduce agent turns**. **Speculative or precomputed work** (start retrieval while the user types; precompute common answers).",
  "Architect the **critical path**: identify sequential dependencies in a request and remove or parallelize them; move non-essential steps (logging, enrichment) off the path.",
  "Set **latency budgets** per step and monitor tails. p99 is often driven by retries, large inputs or long tool calls."
 ],
 ex:{t:"Cutting a 9-second p95",code:[
  "Before (sequential): classify 1.2s -> retrieve 1.8s -> draft 4.5s -> check 1.5s",
  "",
  "Changes:",
  "  classify with fast model                    1.2s -> 0.4s",
  "  retrieve in parallel with classify          -1.8s from critical path",
  "  cache 18k-token system prompt               draft TTFT 2.1s -> 0.7s",
  "  stream the draft to the user                perceived wait ~0.8s",
  "  move 'check' to async post-processing       -1.5s (flag + edit if needed)",
  "",
  "After: p95 total 4.1s, p95 TTFT 0.9s"
 ],note:"Shorten the critical path, cache, stream and right-size models."},
 cs:{s:"An agent's p99 latency is 40 seconds while p50 is 5. Traces show a few requests with many retries on a slow external tool.",w:"Switch to a faster model.",r:"The tail comes from the tool, not the model. Add timeouts and smarter retries, parallelize or cache tool calls, and consider fallbacks for the slow dependency. Then re-measure p99."},
 c:["Track TTFT and total at p50, p95, p99.","Streaming for perceived speed; caching for long prefixes.","Fast models, shorter outputs, thinking only where needed.","Parallelize, cut turns, precompute.","Optimize the critical path; find what drives tails."],
 x:["Optimizing averages while p99 is the problem.","Blaming the model for tool or retry latency.","Extended thinking on simple steps."],
 q:[
  ["E","What does streaming mainly improve?",["Perceived latency, by showing output sooner","Total token cost","Accuracy","Rate limits"],"Earlier first tokens."],
  ["E","Which technique reduces processing time for a long, unchanged system prompt?",["Prompt caching","Higher temperature","More examples","Longer outputs"],"Cached prefix."],
  ["M","Two independent steps run sequentially and both take 2 seconds. Easiest win?",["Run them in parallel","Use a bigger model","Add more retries","Stream both"],"Shorten the critical path."],
  ["M","p50 latency is fine but p99 is terrible. First step?",["Inspect traces of slow requests to find what drives the tail","Switch models","Increase max_tokens","Disable streaming"],"Tails have specific causes."],
  ["H","A verification step adds 1.5s but rarely changes outputs. Best option?",["Move it off the critical path (async), with a mechanism to correct flagged outputs","Remove all verification","Make it synchronous with a bigger model","Run it twice"],"Keep the check, move it off the path."]]}
]});
