(window.DOMS = window.DOMS || []).push({id:2,name:"Production Integration, Reliability, and Knowledge Grounding",short:"Production integration",w:20,ts:[
{id:"2.1",t:"Reliability Engineering for Claude Services",
 why:"The heaviest domain starts with keeping a Claude-powered service up: SLOs, retries, fallbacks and graceful degradation.",
 body:[
  "Define **SLOs** (service level objectives) for what users experience: availability, p95 latency, error rate, and a quality signal. An **error budget** (the allowed failure within the SLO) guides how fast you can ship risky changes.",
  "Handle upstream errors by class: retry `429`, `529` and `5xx` with exponential backoff and jitter, respecting `retry-after`; fail fast on `4xx` request errors. Put **timeouts** on every call and a **circuit breaker** that stops hammering a failing dependency.",
  "Plan **fallbacks** and **graceful degradation**: a smaller model, a cached or templated answer, queuing work for later, or a clear \"try again\" message, rather than a blank error page. Decide in advance which features can degrade.",
  "Protect against **retry storms**: cap retries, add jitter, and shed load when queues back up. Make write actions idempotent so retries are safe."
 ],
 ex:{t:"Resilience policy for a Claude call (illustrative)",code:[
  "policy = Resilience(",
  "  timeout_s=20,",
  "  retry_on={429, 500, 502, 503, 529}, max_attempts=4,",
  "  backoff=\"exponential+jitter\", honor_retry_after=True,",
  "  circuit_breaker={\"error_rate\": 0.5, \"window_s\": 60, \"cooldown_s\": 30},",
  "  fallback=[",
  "    \"smaller_model\",          # degrade quality, keep answering",
  "    \"cached_answer\",          # for known intents",
  "    \"queue_and_notify\"])      # async completion",
  "",
  "SLO: 99.9% successful responses, p95 < 4s, monthly error budget 43m"
 ],note:"Classify errors, bound retries, break circuits, degrade gracefully."},
 cs:{s:"During an upstream overload, every client retries immediately up to 10 times. Traffic multiplies and the service stays down far longer than the provider's incident.",w:"Increase retries so requests eventually get through.",r:"That's a retry storm. Use exponential backoff with jitter, honor retry-after, cap attempts, add a circuit breaker, and degrade gracefully (smaller model, queue, cached answers)."},
 c:["SLOs and error budgets for availability, latency, errors and quality.","Retry 429, 529 and 5xx with backoff and jitter; fail fast on 4xx.","Timeouts and circuit breakers.","Fallbacks: smaller model, cache, queue.","Avoid retry storms; idempotent writes."],
 x:["Unlimited immediate retries.","No timeout on model calls.","All-or-nothing failure with no degradation path."],
 q:[
  ["E","What does a circuit breaker do?",["Stops calling a failing dependency for a cooldown period","Encrypts traffic","Caches responses","Raises rate limits"],"Prevents hammering."],
  ["E","Which response should trigger backoff and retry?",["529 overloaded","400 invalid request","401 unauthorized","403 forbidden"],"Transient overload."],
  ["M","What is an error budget used for?",["Deciding how much risk (such as releases) you can take within the SLO","Paying for API errors","Setting max_tokens","Counting prompt tokens"],"Reliability as a budget."],
  ["M","The primary model is unavailable. What's a graceful degradation?",["Answer with a smaller model or cached response and flag reduced quality","Return a 500 error page","Retry forever","Disable the product"],"Keep serving, at lower fidelity."],
  ["H","Why add jitter to backoff?",["So many clients don't retry at the same moments and cause synchronized spikes","To make retries faster","To reduce token usage","Because the API requires random delays"],"Desynchronize retries."]]},
{id:"2.2",t:"Scale and Throughput Management",
 why:"Questions cover staying inside rate limits at high volume: queues, concurrency control, prioritization and batching.",
 body:[
  "Rate limits apply to **requests per minute** and **tokens per minute** (input and output), per model and organization tier. At scale you design for them rather than hit them by surprise.",
  "Put a **queue** in front of model calls, with **concurrency control** and a **token-aware rate limiter** that tracks both requests and tokens. Read rate-limit response headers to adapt in real time.",
  "**Prioritize**: interactive user traffic gets priority over background jobs; move latency-tolerant work to the **Batches API**. Use **backpressure**: when queues grow, slow producers, shed low-priority load, or tell users to expect delay.",
  "Reduce load: **prompt caching** cuts input-token pressure from repeated prefixes, right-size `max_tokens`, and route simple tasks to smaller models. Plan capacity from forecasts and request limit increases ahead of launches."
 ],
 ex:{t:"Priority queues with a token-aware limiter (illustrative)",code:[
  "limiter = TokenBucket(rpm=4000, input_tpm=2_000_000, output_tpm=400_000)",
  "",
  "queues = {\"interactive\": PriorityQueue(), \"background\": PriorityQueue()}",
  "",
  "def dispatch():",
  "    q = queues[\"interactive\"] if queues[\"interactive\"] else queues[\"background\"]",
  "    job = q.peek()",
  "    if limiter.allow(requests=1, est_in=job.in_tokens, est_out=job.max_tokens):",
  "        run(q.pop())",
  "",
  "# background jobs that can wait hours -> Message Batches API",
  "# update limiter from response headers (remaining requests/tokens)"
 ],note:"Interactive first, tokens counted, offline work moved to batch."},
 cs:{s:"A nightly enrichment job shares the same API key and limits as the customer chat. Every night chat users see 429 errors.",w:"Upgrade to a higher tier and keep running both together.",r:"Separate and prioritize: move the nightly job to the Batches API (or its own capacity and limits), give interactive traffic priority in the queue, and apply backpressure to background work."},
 c:["Limits cover requests and tokens per minute.","Queue plus concurrency control plus token-aware limiting.","Prioritize interactive traffic; batch background work.","Backpressure and load shedding.","Caching, max_tokens and routing reduce pressure."],
 x:["Background jobs competing with users for the same limits.","Counting requests but not tokens.","Discovering limits on launch day."],
 q:[
  ["E","Which dimensions do API rate limits typically cover?",["Requests per minute and tokens per minute","Only requests per day","Only number of users","Only model size"],"Both requests and tokens."],
  ["E","Where should latency-tolerant bulk jobs go?",["The Message Batches API","The interactive chat queue","Streaming endpoints","A higher temperature"],"Batch for offline work."],
  ["M","What is backpressure?",["Slowing or shedding incoming work when downstream capacity is saturated","Retrying faster","Compressing prompts","Raising max_tokens"],"Protect the system under load."],
  ["M","Your limiter counts requests only, yet you still hit limits with few requests. Why?",["Large prompts exhaust the tokens-per-minute limit","The API is broken","Too many users","Streaming is off"],"Token limits matter."],
  ["H","A big launch will triple traffic next week. Best preparation?",["Forecast tokens and requests, load-test, request limit increases, and set priority and fallback rules","Wait and react to 429s","Remove rate limiting from the client","Switch to the largest model"],"Plan capacity ahead."]]},
{id:"2.3",t:"Production MCP and Change Management",
 why:"Running MCP servers in production means versioning, safe rollout and not breaking the agents that depend on your tools.",
 body:[
  "In production, an MCP server is a **dependency** for many agents and clients. Changing a tool's name, schema, description or behavior can silently change agent behavior, since descriptions steer tool selection.",
  "Treat tool interfaces as **contracts**: version them, prefer **additive, backward-compatible changes** (new optional parameters, new tools), deprecate old fields with notice, and keep old versions available during migration.",
  "Roll out like any service: **staging**, **eval runs** of dependent agents against the new server (tool-selection accuracy, task success), **canary** release, monitoring, and a **rollback** path.",
  "Operate remote servers properly: OAuth with scoped tokens, per-user authorization, rate limits, timeouts, health checks, structured errors, and audit logs. Pin or review third-party MCP servers before upgrades, since a changed tool description can alter agent behavior or introduce risk."
 ],
 ex:{t:"Safe MCP tool change",code:[
  "Change: search_tickets gets new filter 'priority'",
  "  v2 schema: priority is OPTIONAL (backward compatible)",
  "  description updated with when-to-use guidance",
  "",
  "Rollout:",
  "  1 staging server + agent eval suite (tool choice, task success)",
  "  2 canary: 10% of agents for 48h; watch error rate, tool-call mix",
  "  3 full rollout; keep v1 available 30 days; announce deprecation",
  "  4 rollback = route back to v1 if tool-selection accuracy drops"
 ],note:"Tool descriptions are behavior: change them like code."},
 cs:{s:"A team renames `get_customer` to `fetch_account` and tightens its schema in one deploy. Overnight, several agents fail tasks or call the wrong tools.",w:"Ask every agent owner to update their prompts.",r:"Treat tools as versioned contracts: add the new tool alongside the old one, keep backward compatibility, run dependent agents' evals in staging, canary the change, deprecate the old tool with notice, and keep a rollback."},
 c:["MCP tools are contracts; descriptions steer behavior.","Version, add rather than break, deprecate with notice.","Staging, agent evals, canary, rollback.","OAuth, per-user authorization, limits, health checks, audit.","Review third-party server updates before adopting."],
 x:["Breaking renames in one deploy.","Changing descriptions without re-running agent evals.","Auto-updating third-party servers in production."],
 q:[
  ["E","Which change to an MCP tool is backward compatible?",["Adding a new optional parameter","Renaming the tool","Making an optional field required","Removing a returned field"],"Additive and optional."],
  ["E","Why can editing a tool description change agent behavior?",["Agents choose tools based on their descriptions","Descriptions are executed as code","Descriptions set rate limits","They change the model version"],"Descriptions steer selection."],
  ["M","How should you validate an MCP server change before full rollout?",["Run dependent agents' evals in staging, then canary with monitoring","Deploy and wait for complaints","Ask the model if it likes the new tool","Test one call manually"],"Eval plus canary."],
  ["M","A third-party MCP server publishes a new version. What's prudent?",["Review and test it before adopting in production","Auto-upgrade immediately","Never update","Fork and remove all descriptions"],"Controlled upgrades."],
  ["H","Which authorization model fits a remote MCP server serving many users' private data?",["OAuth with scoped tokens and per-user authorization checks on each call","One shared service account for all users","No auth inside the VPN","API key in the tool description"],"Per-user access control."]]},
{id:"2.4",t:"Retrieval and Knowledge Grounding at Scale",
 why:"Production RAG fails in retrieval, freshness and permissions far more often than in generation.",
 body:[
  "A retrieval pipeline: **ingest** (parse, clean), **chunk** (by structure, with overlap where useful), **index** (embeddings and often keyword search), **retrieve** (hybrid search, filters), **rerank**, then **generate** with citations and a \"not found\" path.",
  "Quality levers: chunking that keeps meaning together, **hybrid search** (semantic plus keyword for IDs and exact terms), **metadata filters** (product, region, date, version), **reranking**, and **contextual chunks** (adding a short document-level context to each chunk) to reduce lost meaning.",
  "**Freshness**: incremental re-indexing on change, removal of superseded documents, and version and date metadata so the newest policy wins.",
  "**Permissions**: enforce access control at retrieval time, so users only retrieve documents they may see. Never rely on the model to withhold content it was given.",
  "Measure **retrieval** separately (recall at k, precision, whether the right chunk was retrieved) from **generation** (faithfulness, answer correctness)."
 ],
 ex:{t:"Production retrieval flow (illustrative)",code:[
  "query -> rewrite (expand acronyms, add product filter)",
  "      -> hybrid search: BM25 + embeddings, filter tenant=acme, status=current",
  "      -> ACL check: drop docs user u_381 can't read",
  "      -> rerank top 50 -> keep 6",
  "      -> generate: answer only from chunks, cite doc ids, else NOT FOUND",
  "",
  "Metrics: recall@6 on labeled queries 0.91 | faithfulness 0.97",
  "Index: incremental updates on doc change; superseded versions removed"
 ],note:"Filter, enforce permissions, rerank, cite, and measure each stage."},
 cs:{s:"An internal assistant answers an intern's question by quoting a confidential HR investigation document.",w:"Add a system prompt instruction not to reveal confidential documents.",r:"Enforce permissions at retrieval: filter results by the user's access rights before anything reaches the model. Once content is in context, a prompt can't reliably keep it secret."},
 c:["Pipeline: ingest, chunk, index, retrieve, rerank, generate with citations.","Hybrid search, metadata filters, reranking, contextual chunks.","Freshness: incremental indexing, remove superseded docs.","Enforce access control at retrieval.","Measure retrieval and generation separately."],
 x:["Permission checks left to the model.","Stale and current versions indexed together.","Judging RAG only by final answers."],
 q:[
  ["E","Why combine keyword and semantic search?",["Keyword search catches exact terms and IDs that embeddings can miss","It halves the cost","Embeddings require it","To avoid citations"],"Hybrid improves recall."],
  ["E","Where must document permissions be enforced?",["At retrieval, before content reaches the model","In the system prompt","In the final answer formatting","Nowhere for internal tools"],"Filter before context."],
  ["M","Answers cite an outdated policy version. Best fix?",["Remove superseded docs and filter by current status and date metadata","Tell the model to prefer new documents","Increase the number of chunks","Raise temperature"],"Freshness is a data problem."],
  ["M","Which metric isolates retrieval quality?",["Recall at k: whether the right chunk appears in the top k","Answer length","Response latency","Token cost"],"Measure retrieval on its own."],
  ["H","Faithfulness is high but answers are often wrong. Where's the likely problem?",["Retrieval is returning the wrong chunks; the model faithfully uses them","Generation is hallucinating","Citations are malformed","The model tier is too small"],"Faithful to the wrong source."]]}
]});
