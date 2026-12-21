(window.DOMS = window.DOMS || []).push({id:5,name:"Model Selection and Optimization",short:"Models & cost",w:12,ts:[
{id:"5.1",t:"Generation Mechanics and Model Options",
 why:"Questions test how generation actually works (tokens, context, sampling, non-determinism, thinking, effort) and how those settings affect outputs.",
 body:[
  "Models read and write **tokens** (word pieces). Cost and limits are counted in tokens: input tokens (everything you send) and output tokens (what's generated). The **context window** is the maximum input plus output the model can handle in one request; long histories, documents and tool results all count against it.",
  "**Sampling**: the model picks each next token from a probability distribution. `temperature` controls randomness; lower is more focused and repeatable, higher is more varied. Even at low temperature, outputs are **not guaranteed identical** across runs, so design for non-determinism: validate outputs, use schemas, and don't rely on byte-identical answers.",
  "**Extended or adaptive thinking** lets the model reason before answering, improving complex multi-step tasks at the cost of extra tokens and latency. **Effort** settings trade thoroughness for speed and cost.",
  "`max_tokens` caps output length; hitting it truncates the response (`stop_reason: max_tokens`). Stop sequences end generation at a chosen string."
 ],
 ex:{t:"Settings by task",code:[
  "Classify tickets into 6 labels",
  "  temperature low, small max_tokens, schema; no extended thinking",
  "",
  "Brainstorm campaign names",
  "  temperature higher for variety",
  "",
  "Plan a multi-step data migration",
  "  extended or adaptive thinking on, higher effort",
  "",
  "Always:",
  "  validate output; never assume identical results across runs"
 ],note:"Pick settings for the task; design for variability regardless."},
 cs:{s:"A test suite compares Claude's output to a stored string and fails intermittently, even at temperature 0.",w:"Set temperature even lower or retry until it matches.",r:"Outputs aren't guaranteed identical. Test properties instead: schema validity, required fields, correct labels, or a calibrated judge score."},
 c:["Tokens drive cost and limits; context covers input and output.","Temperature trades focus for variety.","Non-determinism is normal; test properties, not exact strings.","Thinking and effort trade cost and latency for reasoning quality.","max_tokens truncates; stop sequences end early."],
 x:["Exact-string tests on generated text.","Extended thinking for simple classification.","Ignoring that tool results consume context."],
 q:[
  ["E","What does lowering temperature do?",["Makes outputs more focused and consistent","Guarantees identical outputs","Increases the context window","Reduces input tokens"],"More focus, not a guarantee."],
  ["E","What counts against the context window?",["Input (prompt, history, documents, tool results) plus output","Only the user's latest message","Only the output","Only the system prompt"],"Everything in the request and response."],
  ["M","When does extended thinking help most?",["Complex multi-step reasoning tasks","Single-label classification","Echoing input text","Formatting dates"],"Hard reasoning benefits."],
  ["M","Why do exact-match tests on generated text fail intermittently?",["Generation is non-deterministic even at low temperature","The API caches randomly","Tokens are counted differently each time","Streaming changes the text"],"Design tests for variability."],
  ["H","A summarizer sometimes ends mid-sentence on long inputs. First thing to check?",["Whether stop_reason is max_tokens because the output cap is too low","Temperature","The API key","Whether streaming is on"],"Truncation shows up in stop_reason."]]},
{id:"5.2",t:"Model Tier Selection and Release Planning",
 why:"Pick the tier that fits quality, latency and cost, and plan for behavior changes when models update.",
 body:[
  "Claude models come in **tiers**: the most capable (best for complex reasoning, coding and agents), balanced mid-tier models (strong quality at lower cost and latency), and the fastest, cheapest tier (high-volume, latency-sensitive, simpler tasks).",
  "Choose by **requirements**: quality bar (measured with your evals), latency budget (for example, under one second for autocomplete), cost per request times volume. Often the answer is **routing**: a fast model handles most traffic, and harder cases escalate to a stronger one.",
  "**Release planning**: new model versions improve capability but can change behavior (format, verbosity, tool-use style). Pin versions in production, test new ones in staging against your golden set and regression evals, roll out gradually, and keep a rollback path. Track deprecation and retirement dates for models you depend on so you migrate before they're removed."
 ],
 ex:{t:"Routing and rollout plan",code:[
  "Routing",
  "  intent detection, FAQ answers        -> fast tier",
  "  complex account disputes             -> mid tier",
  "  agentic code migration               -> most capable tier",
  "",
  "Upgrade plan for a new model version",
  "  1 run golden set + regression evals in staging",
  "  2 compare quality, latency, cost per request",
  "  3 canary: 5% traffic for 1 week, monitor",
  "  4 full rollout; keep previous pinned version for rollback",
  "  5 calendar: deprecation date of the current version"
 ],note:"Evals decide the tier; staged rollouts manage behavior changes."},
 cs:{s:"A team upgrades every production service to the newest model on release day. Two services break because responses got longer and a parser fails.",w:"Always upgrade immediately to get the best model.",r:"Pin versions, test new models against regression evals in staging, roll out gradually with monitoring, and keep a rollback. Behavior changes are expected with new releases."},
 c:["Most capable for hard reasoning and agents; fast tier for volume and latency.","Decide with evals, latency budgets and cost times volume.","Routing mixes tiers.","Pin, test in staging, canary, roll back.","Track deprecation dates."],
 x:["The biggest model for everything.","Upgrading production on release day without evals.","Ignoring model deprecation schedules."],
 q:[
  ["E","A real-time autocomplete feature needs very low latency on simple text. Which tier?",["The fastest tier","The most capable tier with extended thinking","Batch processing","Any tier; latency doesn't vary"],"Latency-sensitive and simple."],
  ["E","Why pin a model version in production?",["To avoid unplanned behavior changes","To get the newest features automatically","To enable streaming","To reduce input tokens"],"Stability."],
  ["M","How should you decide whether a cheaper tier is good enough?",["Run your eval set on it and compare against the quality bar","Read benchmark leaderboards only","Ask the model","Choose by price alone"],"Your own evals decide."],
  ["M","Most queries are simple, but some need deep reasoning. Cost-effective design?",["Route simple queries to a fast tier and escalate complex ones","Send everything to the most capable tier","Send everything to the fast tier","Use batch for live queries"],"Routing matches tier to task."],
  ["H","A model your app relies on has an announced retirement date. Best plan?",["Evaluate replacements in staging well before the date and migrate with a rollback plan","Wait until it stops working","Switch the alias in production immediately","Ignore it; old models never retire"],"Plan migrations ahead."]]},
{id:"5.3",t:"Cost Diagnosis and Optimization",
 why:"Expect a cost spike or high bill and the question: what's the main driver, and which fix (caching, batching, token budgets) addresses it?",
 body:[
  "Start with **diagnosis**: break cost down by feature, by input versus output tokens, and by model tier. Usually one driver dominates.",
  "Common drivers and fixes. A **large repeated prefix** (system prompt, tool definitions, reference docs sent on every call): use **prompt caching**, keeping the cached part stable and at the start. **Latency-tolerant volume** (nightly jobs, back-fills): use the **Batches API** for about half the cost. **Verbose outputs**: set `max_tokens`, ask for concise formats, and use structured outputs. **Bloated context**: trim tool results, prune old turns, summarize. **Wrong tier**: route simple tasks to a cheaper model. **Excess agent iterations**: fix loop termination, tool descriptions and goals.",
  "Measure **after** each change with the same workload, and check quality didn't drop (run your evals)."
 ],
 ex:{t:"Diagnosing a cost spike",code:[
  "Daily cost breakdown",
  "  input tokens:  86%   <- dominant",
  "  output tokens: 14%",
  "",
  "Per request: 18,000 input tokens, of which",
  "  15,000 = identical system prompt + product catalog   <- repeated prefix",
  "   3,000 = user turn + history",
  "",
  "Fix:   cache_control on system prompt + catalog (keep it unchanged)",
  "Check: cache read tokens rising, cost per request falling,",
  "       eval scores unchanged"
 ],note:"Find the dominant driver; apply the matching lever; verify cost and quality."},
 cs:{s:"Costs doubled after a new agent feature launched. Traces show the agent often loops 30+ times re-calling the same search tool.",w:"Switch the whole product to the cheapest model.",r:"The driver is excess agent iterations. Fix the loop: termination on stop_reason, clearer tool descriptions and results, and a reasonable cap. Downgrading the model may make looping worse."},
 c:["Diagnose: by feature, input vs output, tier.","Repeated prefix means caching.","Latency-tolerant volume means batching.","Verbose output means token budgets and formats.","Bloated context means trimming; wrong tier means routing; loops mean fixing the agent.","Re-measure cost and quality after changes."],
 x:["Applying every optimization without finding the driver.","Caching a prefix that changes every request.","Cutting cost in a way that breaks quality without running evals."],
 q:[
  ["E","Which fix targets a large, identical system prompt sent on every request?",["Prompt caching","Batching","Higher temperature","Streaming"],"Reuse the stable prefix."],
  ["E","Which work fits the Batches API for lower cost?",["Nightly summarization of yesterday's tickets","A live chat reply","Autocomplete","A user waiting on a page load"],"Latency-tolerant volume."],
  ["M","Caching was added, but cache hits stay near zero. Likely cause?",["The cached prefix changes between requests, for example a timestamp at the top","Caching only works with streaming","The model tier is too small","max_tokens is too low"],"The prefix must be identical."],
  ["M","Output tokens dominate cost for a report generator that writes long prose nobody reads in full. Fix?",["Set concise formats and max_tokens budgets","Cache the system prompt","Use batch","Raise temperature"],"Address the dominant driver."],
  ["H","After an optimization, cost dropped 40%. What must you check before declaring success?",["That eval scores and quality didn't drop on the same workload","Nothing else","That latency increased","That the API key changed"],"Cost cuts must preserve quality."]]}
]});
