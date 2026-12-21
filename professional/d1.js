(window.DOMS = window.DOMS || []).push({id:1,name:"Advanced Agent Architecture and Orchestration",short:"Agent architecture",w:17,ts:[
{id:"1.1",t:"Multi-Agent Orchestration",
 why:"At production scale, multi-agent systems fail in coordination, not in individual calls. Expect questions on delegation contracts, fan-out limits and result aggregation.",
 body:[
  "An **orchestrator** plans, delegates to **worker agents** in isolated contexts, and aggregates results. At scale the hard parts are the **contracts** between them: what each worker receives, what it must return, and what happens when it fails.",
  "Define a **structured delegation contract**: goal, constraints, inputs, budget (tokens, time, tool calls) and an output schema with status, results, evidence and coverage gaps. Free-text handoffs lose information and can't be validated.",
  "Control **fan-out**. Unbounded parallel subagents multiply cost, hit rate limits and overwhelm aggregation. Cap concurrency, use a work queue, and size tasks so each worker's result fits comfortably in the orchestrator's context.",
  "**Aggregation**: validate each worker result against the schema, de-duplicate, resolve conflicts explicitly (keep both with attribution, or re-check), and record which parts are partial or failed. Workers should retry transient failures locally and escalate only what they can't resolve."
 ],
 ex:{t:"Delegation contract (illustrative)",code:[
  "task = {",
  "  \"goal\": \"Find breaking API changes between v3 and v4 of payments-sdk\",",
  "  \"inputs\": {\"repo\": \"payments-sdk\", \"paths\": [\"src/client/**\"]},",
  "  \"constraints\": [\"read-only\", \"cite file:line for every finding\"],",
  "  \"budget\": {\"max_tool_calls\": 40, \"max_minutes\": 10},",
  "  \"output_schema\": {\"status\": \"ok|partial|failed\",",
  "                    \"findings\": [{\"change\": \"...\", \"evidence\": \"file:line\"}],",
  "                    \"gaps\": [\"...\"]}",
  "}",
  "# Orchestrator: queue with max 6 concurrent workers;",
  "# validate each result; merge; report gaps explicitly"
 ],note:"Budgets, schemas and explicit gaps make delegation operable."},
 cs:{s:"An orchestrator spawns a subagent per file for a 3,000-file repo. The run hits rate limits, costs spike, and the orchestrator's context overflows while merging results.",w:"Request a higher rate limit and a bigger context window.",r:"Bound fan-out: group files into right-sized tasks, run them through a concurrency-capped queue, require compact structured outputs, and aggregate incrementally (or hierarchically) instead of loading everything at once."},
 c:["Orchestrator plans, delegates and aggregates; workers are isolated.","Structured contracts: goal, inputs, constraints, budget, output schema.","Bound fan-out with queues and concurrency caps.","Validate, de-duplicate and reconcile results; record gaps.","Workers recover locally; escalate with context."],
 x:["Unbounded parallel spawning.","Free-text handoffs with no schema.","Silently dropping failed workers from the final result."],
 q:[
  ["E","What belongs in a delegation contract to a worker agent?",["Goal, inputs, constraints, budget and an output schema","Only the user's original message","The orchestrator's full history","The API key"],"Explicit contracts make work checkable."],
  ["E","Why cap subagent concurrency?",["To control cost, respect rate limits and keep aggregation manageable","Because the API allows only one call at a time","To improve model accuracy","To enable caching"],"Unbounded fan-out breaks things."],
  ["M","Two workers return conflicting facts. Best aggregation behavior?",["Keep both with sources and flag the conflict, or dispatch a targeted re-check","Keep the first one returned","Average them","Drop both silently"],"Reconcile explicitly."],
  ["M","A worker fails after its retries. What should the orchestrator's final output show?",["Which part is missing and why, as a coverage gap","Nothing; omit it quietly","A fabricated placeholder result","An abort of the whole job"],"Transparent partial results."],
  ["H","Merging 400 worker results overflows the orchestrator's context. Best design change?",["Hierarchical or incremental aggregation over compact structured results","A bigger model","Ask workers for longer explanations","Run everything sequentially in one agent"],"Shape results and aggregate in stages."]]},
{id:"1.2",t:"Durable Execution and State Management",
 why:"Long-running agents crash, time out and get redeployed. The exam asks how to make them resumable without repeating side effects.",
 body:[
  "**Durable execution** means an agent's progress survives failures. Persist state at **checkpoints**: after each completed step, write what was done, its outputs and what comes next to a durable store (database, object storage, a workflow engine).",
  "On restart, **resume from the last checkpoint** instead of starting over. Keep the full message history or a compact state summary so the agent can continue coherently.",
  "Make side-effecting steps **idempotent**: use idempotency keys for payments, emails and tickets, and check \"already done?\" before acting. Otherwise a retry after a crash duplicates actions.",
  "Separate **deterministic orchestration** (your code or a workflow engine: retries, timers, sequencing) from **non-deterministic model calls** (recorded results). Durable workflow engines are built for this pattern. Set **timeouts and heartbeats** so stuck steps are detected and retried."
 ],
 ex:{t:"Checkpointed, idempotent steps (illustrative)",code:[
  "def run(job_id):",
  "    state = store.load(job_id) or {\"step\": 0, \"outputs\": {}}",
  "    for i, step in enumerate(STEPS[state[\"step\"]:], start=state[\"step\"]):",
  "        out = step.execute(state, idempotency_key=f\"{job_id}:{i}\")",
  "        state[\"outputs\"][step.name] = out",
  "        state[\"step\"] = i + 1",
  "        store.save(job_id, state)          # checkpoint after every step",
  "",
  "# send_invoice() passes idempotency_key to the billing API,",
  "# so a replay after a crash never sends twice"
 ],note:"Checkpoint after each step; replays are safe because actions are idempotent."},
 cs:{s:"A 6-hour data-migration agent crashes at hour 5 during a deploy. Restarting from scratch re-sends 2,000 customer notification emails.",w:"Avoid deploying while agents are running.",r:"Make the agent durable: checkpoint after each step, resume from the last checkpoint, and send emails with idempotency keys so replays can't duplicate them."},
 c:["Checkpoint progress to a durable store after each step.","Resume from the last checkpoint.","Idempotency keys for every side effect.","Deterministic orchestration around recorded model calls.","Timeouts and heartbeats detect stuck work."],
 x:["In-memory state only.","Retries that repeat side effects.","Fixing crashes with longer timeouts."],
 q:[
  ["E","What is a checkpoint in durable execution?",["A saved record of completed steps and state to resume from","A log line printed to the console","A model version pin","A rate-limit check"],"Resumable state."],
  ["E","Why use idempotency keys on side-effecting calls?",["So retries or replays don't duplicate the action","To speed up calls","To authenticate the user","To enable streaming"],"Safe replays."],
  ["M","An agent restarts after a crash. What should it do?",["Load the last checkpoint and continue from the next step","Start over from step one","Ask the user what happened","Skip to the final step"],"Resume, don't repeat."],
  ["M","How do you detect a step that hung without erroring?",["Timeouts and heartbeats that trigger retry or escalation","Wait indefinitely","Ask the model if it's stuck","Increase max_tokens"],"Detect stalls actively."],
  ["H","Which split makes long agent workflows most reliable?",["Deterministic orchestration (retries, sequencing, timers) around recorded model-call results","Let the model manage its own retries and timers in the prompt","One long API call with a huge max_tokens","Cron jobs re-running the whole task hourly"],"Durable orchestration plus recorded outputs."]]},
{id:"1.3",t:"Architecture Selection at Scale",
 why:"At scale, the architecture choice drives cost, latency and failure rates. Know when to use workflows, single agents, multi-agent systems, routing and batch.",
 body:[
  "Choose the **simplest architecture that meets the requirements at the expected volume**. A deterministic **workflow** (prompt chain, router, parallel sections) is cheaper, faster and easier to test than an agent. Use an **agent** where steps depend on discoveries. Use **multi-agent** only for parallelizable, context-heavy work where its extra cost buys real quality or speed.",
  "Combine patterns: a **router** sends easy requests to a fast model and hard ones to a capable model or an agent; **batch** handles offline volume; **caching** absorbs repeated context.",
  "Decide with **numbers**: requests per second, p95 latency targets, cost per task, quality on evals, and failure modes. Model the cost: tokens per task times volume, times the agent's average number of turns.",
  "Revisit choices as traffic grows. What was fine at 1,000 tasks a day may be unaffordable at 1 million."
 ],
 ex:{t:"Architecture by requirement",code:[
  "2M support messages/day, p95 < 2s",
  "  -> router: fast model for FAQ/intent (80%), mid model for the rest,",
  "     agent only for account investigations (2%)",
  "",
  "Weekly compliance review of 500k documents",
  "  -> batch workflow (classify -> extract -> flag), no agent",
  "",
  "Deep research reports, 50/day, quality first",
  "  -> orchestrator + subagents, capable model",
  "",
  "Cost model: tokens/task x turns x volume x price -> compare designs"
 ],note:"Match the pattern to the volume, latency and quality numbers."},
 cs:{s:"A startup routes every request, including \"what are your hours?\", through a multi-agent research system. At 100k requests a day, cost and latency are unacceptable.",w:"Negotiate a volume discount.",r:"Add a router: answer simple intents with a fast model or cached answers, and reserve the multi-agent path for the small share of requests that need it. Architecture, not price, is the problem."},
 c:["Simplest architecture that meets the requirements at volume.","Workflow before agent; agent before multi-agent.","Routing, batch and caching combine with any pattern.","Decide with throughput, latency, cost and eval numbers.","Revisit as volume grows."],
 x:["One heavyweight path for all traffic.","Choosing multi-agent for prestige.","Ignoring average turns per task in cost models."],
 q:[
  ["E","What's the default starting point for a predictable high-volume task?",["A deterministic workflow","A multi-agent system","A fully autonomous agent","Manual processing"],"Simple and testable."],
  ["E","What does a router do in a Claude system?",["Sends each request to the cheapest path that can handle it","Stores conversation history","Encrypts API keys","Caches prompts"],"Match path to difficulty."],
  ["M","Which factor is often missed when estimating agent cost?",["The average number of turns (calls) per task","The font of the prompt","The API key length","The number of developers"],"Agents make many calls."],
  ["M","A nightly job processes 1M records with no user waiting. Best fit?",["A batch workflow","Realtime multi-agent","Streaming chat","A single interactive agent"],"Offline volume means batch."],
  ["H","Multi-agent improved report quality 3% on evals but tripled cost. How should you decide?",["Weigh the quality gain against cost and the business value of that 3%, using the eval and cost numbers","Always take the higher quality","Always take the cheaper option","Ask the model which is better"],"Trade-offs are decided with data."]]},
{id:"1.4",t:"Context and Memory Architecture",
 why:"Production agents need a deliberate design for what goes into context, what persists across sessions, and how memory stays correct.",
 body:[
  "Design **layers** of context: **instructions** (stable, cacheable), **working context** (current task, recent turns), **retrieved knowledge** (fetched per need), and **long-term memory** (facts persisted across sessions).",
  "**Working context** management: compaction or summarization of old turns, pruning tool output, and a protected block of critical facts. Put stable content first so prompt caching works.",
  "**Long-term memory**: store facts, preferences and decisions in a store the agent reads and writes through tools (a memory tool, files, a database). Scope it per user, tenant or project so data never leaks between them.",
  "Memory needs **lifecycle management**: provenance (where and when a fact came from), expiry or review, correction and deletion (including for privacy requests), and limits so stale or wrong memories don't accumulate. Evaluate memory: does recalling it improve outcomes, or does it cause errors?"
 ],
 ex:{t:"Context layers for a support agent",code:[
  "[cached]    system prompt + policies + tool definitions",
  "[per turn]  case facts: tenant=acme, user=u_381, plan=Pro, open ticket T-77",
  "[retrieved] top 3 policy chunks for the current question",
  "[recent]    last 6 turns verbatim; older turns summarized",
  "",
  "Long-term memory (scoped to tenant=acme, user=u_381):",
  "  {\"fact\": \"prefers email over phone\", \"source\": \"T-52\",",
  "   \"saved\": \"2026-10-02\", \"review_by\": \"2027-04-02\"}"
 ],note:"Stable first (cacheable), scoped memory with provenance and review."},
 cs:{s:"An assistant tells one enterprise customer about another customer's open ticket. Memory is stored in one shared collection keyed only by user name.",w:"Add a system prompt rule not to mention other customers.",r:"Fix the memory architecture: scope storage and retrieval by tenant and user ID, enforce the scope in code, and audit existing memories. Isolation is a data-layer guarantee."},
 c:["Layers: instructions, working context, retrieval, long-term memory.","Stable content first for caching; compact and prune working context.","Scope memory per user or tenant, enforced in code.","Provenance, review, correction and deletion for memory.","Evaluate whether memory helps."],
 x:["Shared memory across tenants.","Memories with no source or expiry.","Volatile content at the start of the prompt, breaking caching."],
 q:[
  ["E","Why put stable instructions at the start of the context?",["It enables prompt caching of the unchanged prefix","The model ignores later content","It's required by the API","It reduces output tokens"],"Cache-friendly ordering."],
  ["E","What must long-term memory be scoped by in a multi-tenant app?",["Tenant and user, enforced in code","Model version","Time of day","Prompt length"],"Isolation."],
  ["M","Why record provenance (source and date) on each memory?",["So stale or wrong memories can be traced, reviewed and corrected","To make memories longer","For prompt caching","Because tools require it"],"Lifecycle management."],
  ["M","A user asks for their data to be deleted. What must the memory design support?",["Finding and deleting all of that user's memories","Summarizing them","Moving them to another tenant","Nothing; memories are anonymous"],"Deletion is a requirement."],
  ["H","Adding long-term memory lowered eval scores on new-user tasks. Most likely issue?",["Irrelevant or stale memories are being retrieved into context; tighten relevance and review","Memory always hurts","The model is too small","Caching is broken"],"Evaluate and filter memory."]]}
]});
