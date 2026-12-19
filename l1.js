/* Lessons for Domain 1: Agentic Architecture & Orchestration */
window.L = window.L || {};
Object.assign(window.L, {
"1.1": {
 why: "Every agent on the exam sits on top of this loop. If you can't say exactly when it continues and when it stops, the harder orchestration questions fall apart.",
 body: [
  "An **agentic loop** is how Claude moves from answering once to working on its own. You send a request with a list of tools. Claude either answers, or asks you to run one or more tools. You run them, send back the results, and ask again. This repeats until the task is done.",
  "The Messages API is **stateless**. Claude remembers nothing between calls, so every request must carry the whole conversation: the user's task, each assistant reply (including its `tool_use` blocks), and each set of results. Results go back in a **user** message as `tool_result` blocks, and each one carries the `tool_use_id` of the call it answers. Leave the assistant turn out, or mismatch the ids, and the API rejects the request or Claude loses track.",
  "The control signal is `stop_reason` on every response. `tool_use` means Claude wants tools run: keep going. `end_turn` means Claude believes it is finished: stop. `max_tokens` means the reply was **cut off**, so it is neither success nor a tool request; handle it as an error or continue with more room. You may also meet `stop_sequence`, `pause_turn` (a long server-side turn paused; send it back to continue) and `refusal`.",
  "A response can mix text and tool calls, e.g. \"Let me check that order\" followed by a `tool_use` block. That is why reading the text, or checking whether the first block is text, is unreliable. A maximum-iteration cap is still good practice, but only as a safety net around a loop driven by `stop_reason`; a cap alone either cuts off real work or hides a bug."
 ],
 ex: {t: "A correct agentic loop (Python, Anthropic SDK)", code: [
  "import anthropic",
  "client = anthropic.Anthropic()",
  "messages = [{\"role\": \"user\", \"content\": task}]",
  "",
  "for _ in range(50):                      # safety net only",
  "    resp = client.messages.create(",
  "        model=MODEL, max_tokens=4096,",
  "        tools=TOOLS, messages=messages)",
  "    messages.append({\"role\": \"assistant\", \"content\": resp.content})",
  "",
  "    if resp.stop_reason == \"end_turn\":",
  "        break                            # finished",
  "    if resp.stop_reason == \"max_tokens\":",
  "        raise RuntimeError(\"Reply truncated - not a success\")",
  "    if resp.stop_reason == \"tool_use\":",
  "        results = []",
  "        for block in resp.content:",
  "            if block.type == \"tool_use\":",
  "                out = run_tool(block.name, block.input)",
  "                results.append({\"type\": \"tool_result\",",
  "                                \"tool_use_id\": block.id,",
  "                                \"content\": out})",
  "        messages.append({\"role\": \"user\", \"content\": results})"
 ], note: "Notice: the assistant turn is appended before the results, every result carries its tool_use_id, all tool calls in one reply are answered together, and the cap wraps the stop_reason check rather than replacing it."},
 cs: {s: "Your support agent sometimes replies \"I've found your order and I'm processing the refund now\" and then nothing happens. The loop code ends whenever the response contains any text.", w: "Raise the iteration limit, or tell Claude in the prompt to never write text before calling a tool.", r: "Drive the loop from `stop_reason`. Here the reply contained text plus a `tool_use` block (stop_reason `tool_use`), and the code stopped before running the refund tool. Prompt tweaks only make this rarer; the structured signal fixes it."},
 q: [
  ["E","What does `stop_reason: \"max_tokens\"` mean?",["The reply was cut off by the token limit, so it is not a finished answer","Claude finished the task and used exactly the allowed tokens","Claude wants a tool to be run before continuing","The conversation has reached the context window limit"],"Truncation is its own case: not done, not a tool request."],
  ["M","Claude returns two `tool_use` blocks in one response. How should you send results back?",["Run both and return both `tool_result` blocks in a single user message, each with its own `tool_use_id`","Run the first, send its result, then run the second on the next turn","Run both and combine their outputs into one text message","Send only the result of whichever tool finished first"],"Answer every tool call from a turn together, matched by id."]
 ]
},
"1.2": {
 why: "Multi-agent questions are common because they test design judgment: who owns the plan, who sees what, and where failures are caught.",
 body: [
  "In a **coordinator–subagent** (hub-and-spoke) design, one coordinator agent owns the task. It breaks the request into pieces, hands each piece to a specialist subagent, collects the results and produces the final answer. Subagents never talk to each other directly; everything goes through the hub.",
  "Why route everything through the coordinator? **Observability**: there is one place to see what was asked, what came back and what went wrong. **Consistent error handling**: one component decides whether to retry, re-route or report a gap. **Control over context**: the coordinator decides exactly what each subagent sees.",
  "Each subagent starts with a **fresh, isolated context**. It does not inherit the coordinator's conversation, so it knows only what the coordinator writes into its prompt. Isolation is a feature, since each worker gets a clean, focused context, but it means the coordinator must pass everything that matters.",
  "Two coordinator mistakes show up often. **Too-narrow decomposition**: the plan leaves out whole areas, so every subagent succeeds and the report is still incomplete; that is a coordinator failure, not a subagent one. **No quality check**: good coordinators read the combined output, compare it with the original question, re-delegate targeted work to fill gaps, then synthesize again. This loop is called **iterative refinement**."
 ],
 ex: {t: "Coordinator flow with a gap check (illustrative pseudocode)", code: [
  "plan = coordinator.decompose(question)",
  "# e.g. [\"visual art\", \"music\", \"writing\", \"film\", \"games\"]",
  "",
  "findings = run_in_parallel([subagent(topic) for topic in plan])",
  "report = synthesizer(findings)",
  "",
  "for round in range(2):                 # bounded refinement",
  "    gaps = coordinator.find_gaps(question, report)",
  "    if not gaps:",
  "        break",
  "    findings += run_in_parallel([subagent(g) for g in gaps])",
  "    report = synthesizer(findings)"
 ], note: "Coverage is checked against the original question, not just against the plan. That catches a plan that was too narrow."},
 cs: {s: "A research system asked about \"AI in healthcare\" produces a polished report about diagnostic imaging only. Each subagent's output is accurate and well sourced.", w: "Improve the search subagent's prompt or give it more tools.", r: "The coordinator's decomposition was too narrow (it never assigned drug discovery, admin automation, patient communication...). Fix the planning step, and add a gap check that compares the report with the original question before finishing."},
 q: [
  ["E","Why does every message in a hub-and-spoke system pass through the coordinator?",["It gives one point for observability, error handling and context control","It is the only way the API allows agents to share data","It makes the subagents run faster","It removes the need for subagents to have prompts"],"Central routing is a design choice for visibility and control."],
  ["M","Every subagent completed its task correctly, but the final answer misses a major part of the question. Where is the fault most likely?",["The coordinator's decomposition or its final gap check","The subagents' tool descriptions","The model temperature of the subagents","The size of the subagents' context windows"],"Correct workers plus incomplete output points to the plan."]
 ]
},
"1.3": {
 why: "Knowing how subagents are spawned, and what they can and can't see, decides most context-passing questions.",
 body: [
  "In the Claude Agent SDK, a coordinator starts subagents by calling the **Task tool** (renamed the Agent tool in newer versions; the exam guide uses \"Task\"). That tool must be in the coordinator's `allowedTools`. If it isn't, the coordinator simply can't delegate, however good the subagent definitions are.",
  "Each subagent is defined with a **description** (when the coordinator should use it), a **prompt** (its role and instructions) and its own **tool list**. Keep each subagent's tools to what its role needs.",
  "Because subagents start blank, the coordinator must **pass context explicitly** in the Task prompt: the goal, constraints, relevant earlier findings, and the sources they came from. Use a structured format, such as a list of records with claim, source URL and date, rather than a prose summary that drops the metadata.",
  "Tell subagents **what good looks like**, not every step: \"Find 3–5 peer-reviewed sources from 2023 or later on X; return claim, URL, excerpt, date for each.\" Goals and quality criteria let the subagent adapt; a rigid recipe breaks when reality differs.",
  "For speed, the coordinator can emit **several Task calls in one response**. They then run in parallel instead of one per turn."
 ],
 ex: {t: "Defining subagents (Python Agent SDK, illustrative)", code: [
  "from claude_agent_sdk import ClaudeAgentOptions, AgentDefinition",
  "",
  "options = ClaudeAgentOptions(",
  "    allowed_tools=[\"Task\", \"Read\"],      # Task is required to delegate",
  "    agents={",
  "        \"web_researcher\": AgentDefinition(",
  "            description=\"Finds and verifies sources on one subtopic.\",",
  "            prompt=\"Return findings as JSON records: \"",
  "                   \"claim, source_url, excerpt, published_date.\",",
  "            tools=[\"WebSearch\", \"WebFetch\"]),",
  "        \"synthesizer\": AgentDefinition(",
  "            description=\"Writes the report from structured findings.\",",
  "            prompt=\"Keep every claim tied to its source.\",",
  "            tools=[\"Read\"]),",
  "    })"
 ], note: "Check current SDK docs for exact names; what the exam tests is the pattern: Task allowed on the coordinator, scoped tools per subagent, structured outputs."},
 cs: {s: "The synthesizer keeps writing claims like \"studies show\" without saying which study. The coordinator passes it a paragraph summarizing what the researchers found.", w: "Instruct the synthesizer to always cite sources.", r: "The synthesizer can't cite what it was never given. Pass findings as structured claim–source records, so attribution survives the handoff."},
 q: [
  ["E","What is the best way for a coordinator to brief a subagent?",["State the goal, constraints, relevant prior findings and quality criteria explicitly in its prompt","Rely on the subagent reading the coordinator's history","Give a detailed step-by-step procedure with no goal","Send only the user's original question"],"Explicit, goal-oriented briefs work best because the subagent starts blank."],
  ["M","A coordinator needs four independent searches done quickly. How should it start them?",["Emit four Task calls in a single response so they run in parallel","Call Task once per turn, waiting for each result","Give one subagent all four searches in sequence","Skip subagents and do all four itself"],"Multiple tool calls in one response run in parallel."]
 ]
},
"1.4": {
 why: "Scenario questions love a business rule that \"must always\" hold. The answer turns on whether a prompt is enough or code is needed.",
 body: [
  "Prompts steer behavior **probabilistically**. Even a well-written rule like \"always verify identity before refunds\" will occasionally be skipped across thousands of conversations. When a rule has legal, financial or safety weight, enforce it **in code**: a prerequisite gate that refuses to run `process_refund` until `verify_customer` has returned a verified ID in this session.",
  "A gate should fail usefully: return a clear, structured error that tells the agent what to do next (\"verify the customer first\"). The agent then corrects course instead of retrying blindly.",
  "**Multi-concern requests**: customers often bundle issues (\"my order is late and I was charged twice\"). Strong agents list each concern, investigate each, in parallel where they are independent, using the shared context (same customer, same account), then reply once covering everything. Answering only the first concern is a classic failure.",
  "**Handoffs to humans**: when an agent escalates, the human usually hasn't read the transcript. Give them a structured summary: who the customer is, what they want, what was found, what was tried, exact amounts and dates, and the recommended next step. It saves the human minutes per case and prevents the customer from repeating themselves."
 ],
 ex: {t: "A prerequisite gate and a handoff summary", code: [
  "def dispatch(name, args, session):",
  "    if name == \"process_refund\" and not session.get(\"verified_id\"):",
  "        return {\"isError\": True, \"errorCategory\": \"permission\",",
  "                \"isRetryable\": False,",
  "                \"message\": \"Identity not verified. Call verify_customer first.\"}",
  "    return TOOLS[name](**args)",
  "",
  "handoff = {",
  "  \"customer_id\": \"C-48213\",",
  "  \"request\": \"Refund for duplicate charge\",",
  "  \"findings\": \"Two charges of $89.00 on 2026-12-02, one order\",",
  "  \"actions_taken\": [\"verified identity\", \"confirmed duplicate\"],",
  "  \"blocked_by\": \"Refunds over policy limit need approval\",",
  "  \"recommended\": \"Approve refund of $89.00\"",
  "}"
 ], note: "The gate is deterministic; the prompt can still explain the rule so the agent rarely hits it."},
 cs: {s: "An audit finds that 0.4% of refunds were issued without identity verification, even though the system prompt says it in bold.", w: "Rewrite the instruction more forcefully and add few-shot examples.", r: "Add a programmatic gate that blocks the refund tool until verification has succeeded. A non-zero failure rate is unacceptable for a compliance rule, and only code gets it to zero."},
 q: [
  ["E","Which is a deterministic way to enforce a workflow order?",["Code that blocks a tool until a prerequisite step has succeeded","A bold instruction in the system prompt","Few-shot examples showing the correct order","Asking the model to plan before acting"],"Only code-level gates are deterministic."],
  ["M","What should a blocked tool call return to the agent?",["A structured error explaining why it was blocked and what step is needed first","Nothing; silently skip the call","A generic \"Operation failed\" message","A fake success so the conversation continues"],"Useful errors let the agent recover correctly."]
 ]
},
"1.5": {
 why: "Hooks are the SDK's way to make guarantees. The exam asks when to reach for one and which kind.",
 body: [
  "**Hooks** are your code, run automatically at fixed points in the agent's life cycle. Two matter most here. A **PreToolUse** hook runs before a tool executes; it can allow the call, block it with a reason, or steer the agent elsewhere. A **PostToolUse** hook runs after a tool returns; it can inspect or reshape the result before the model reasons over it.",
  "**Normalization** belongs in post-tool processing. If one MCP server returns Unix timestamps, another ISO 8601, and a third \"12/03\", the model may mix them up. Converting everything to one format in code gives consistent input every time. The same goes for numeric status codes (turn `3` into `\"shipped\"`) and for trimming huge results down to useful fields.",
  "**Policy enforcement** belongs in pre-tool interception. Example: refunds above $500 must go to a human. A PreToolUse hook on the refund tool checks the amount, denies the call with an explanation, and the agent escalates instead.",
  "The rule of thumb: **hooks for guarantees, prompts for judgment.** Tone, phrasing and when to ask a clarifying question are judgment calls where a rare miss is tolerable, so prompts are fine. Money limits, data access rules and required ordering need hooks."
 ],
 ex: {t: "A PreToolUse hook that blocks large refunds (Python Agent SDK, illustrative)", code: [
  "from claude_agent_sdk import ClaudeAgentOptions, HookMatcher",
  "",
  "async def refund_limit(input_data, tool_use_id, context):",
  "    amount = input_data[\"tool_input\"].get(\"amount\", 0)",
  "    if amount > 500:",
  "        return {\"hookSpecificOutput\": {",
  "            \"hookEventName\": \"PreToolUse\",",
  "            \"permissionDecision\": \"deny\",",
  "            \"permissionDecisionReason\":",
  "                \"Refunds over $500 need a human. Use escalate_to_human.\"}}",
  "    return {}",
  "",
  "options = ClaudeAgentOptions(hooks={",
  "    \"PreToolUse\": [HookMatcher(matcher=\"mcp__billing__process_refund\",",
  "                               hooks=[refund_limit])]})"
 ], note: "The deny reason goes back to Claude, so it knows to escalate rather than retry."},
 cs: {s: "Your order agent sometimes tells customers their package \"arrived in 1970\". One shipping tool returns dates as Unix epoch seconds.", w: "Add an instruction explaining epoch timestamps to the system prompt.", r: "Normalize the field in post-tool processing (a PostToolUse step) so the model always sees ISO 8601 dates. That is deterministic and works across every tool."},
 q: [
  ["E","Which hook runs before a tool executes and can block it?",["PreToolUse","PostToolUse","SessionStart","Stop"],"PreToolUse intercepts calls before they run."],
  ["M","Several tools return status as numbers (1, 2, 3). The model sometimes misreads them. Best fix?",["Map the codes to names in post-tool processing before the model sees them","Explain the code table in the system prompt","Add few-shot examples with each code","Ask the model to look the codes up each time"],"Normalize in code for consistent results."]
 ]
},
"1.6": {
 why: "Choosing between a fixed chain and an adaptive plan is a recurring judgment question, especially in the code review and CI scenarios.",
 body: [
  "**Prompt chaining** splits a job into a fixed sequence of focused steps, each one prompt. It fits work whose shape you know in advance. For a code review: one pass per file against the checklist, then a separate **cross-file pass** that looks only at how the files interact (API contracts, shared state, naming consistency).",
  "Why not one big prompt? **Attention dilution**: with many files at once, the model goes deep on the first few and skims the rest, and its findings may contradict each other. Smaller focused passes keep quality even across the whole job. A bigger context window doesn't fix this, because the problem is focus, not space.",
  "**Adaptive (dynamic) decomposition** fits open-ended work where you don't know the shape yet. \"Add tests to this undocumented legacy codebase\" can't be pre-planned. First map the structure, find the high-risk, high-traffic areas, write a prioritized plan, and update it as you discover dependencies.",
  "Exam tip: look for words like **predictable, checklist, known steps** (choose chaining) versus **unknown, explore, legacy, open-ended** (choose adaptive)."
 ],
 ex: {t: "A fixed review chain (illustrative)", code: [
  "file_findings = []",
  "for f in changed_files:",
  "    file_findings.append(review_file(f, checklist))   # focused pass",
  "",
  "integration = review_cross_file(",
  "    summaries=[s.summary for s in file_findings],",
  "    focus=[\"API contracts\", \"shared state\", \"error handling\"])",
  "",
  "report = merge(file_findings, integration)"
 ], note: "The cross-file pass gets summaries rather than whole files, so it can focus on interactions."},
 cs: {s: "Your team asks Claude to \"modernize the payment module\". Nobody knows how many services depend on it.", w: "Give Claude a fixed 6-step plan: update imports, rename functions, update tests, and so on.", r: "Use adaptive decomposition: first map who calls the module and how, identify the riskiest dependencies, then plan and adjust as you learn. A fixed plan written blind will be wrong."},
 q: [
  ["E","What is attention dilution?",["Quality drops for later items when the model handles too many at once","The model forgets its system prompt","Tool calls become slower over time","The context window is too small to load files"],"It is a focus problem, solved by smaller passes."],
  ["M","Which task fits adaptive decomposition best?",["Investigating why an unfamiliar service is slow","Checking each of 10 files against a style checklist","Translating 50 strings with a fixed glossary","Formatting dates in a known set of reports"],"Unknown shape means plan as you learn."]
 ]
},
"1.7": {
 why: "Session questions test whether you know when earlier context helps and when it becomes a liability.",
 body: [
  "Long investigations often span several sittings. Claude Code and the Agent SDK let you **resume** a session, picking up the exact conversation, including earlier tool results. On the CLI: `claude --resume <name-or-id>` (or `--continue` for the most recent).",
  "Resuming is right when the earlier context is **still true**. If the code you read yesterday hasn't changed, those file reads are valid and resuming saves time.",
  "**Forking** creates a new branch from an existing session: both branches share the history up to that point, then diverge independently. Use it to try two approaches from the same analysis without them contaminating each other. CLI: `--resume <id> --fork-session`; SDK: `fork_session=True` when resuming.",
  "When the world has changed, old context becomes **stale**: the session \"remembers\" file contents that are no longer true, and the agent may reason from them. If a few known files changed, resume and **name the changed files** so the agent re-reads them. If much has changed, start a **new session** seeded with a short structured summary of the conclusions that still hold."
 ],
 ex: {t: "Resume, fork, or restart", code: [
  "# Continue yesterday's work (context still valid)",
  "claude --resume auth-investigation",
  "",
  "# Try approach B without disturbing approach A",
  "claude --resume auth-investigation --fork-session",
  "",
  "# A few files changed: resume and say which",
  "claude --resume auth-investigation",
  "> Since last time, src/auth/session.ts and token.ts changed. Re-read them first.",
  "",
  "# Lots changed: fresh session + summary",
  "claude",
  "> Summary of prior findings that still hold: ..."
 ], note: "The decision rule: is the remembered context still true?"},
 cs: {s: "You paused a bug hunt on Friday. Over the weekend, a teammate merged a refactor touching 60 files, including the ones you'd read.", w: "Resume the session; Claude will notice the changes.", r: "Start a fresh session seeded with a summary of the conclusions that still hold. The resumed session holds stale file contents and may confidently reason from code that no longer exists."},
 q: [
  ["E","When is resuming a session the right choice?",["When the earlier context, including file reads, is still accurate","Whenever you return to the same task","Only when the session is less than an hour old","When you want to try a different approach in parallel"],"Valid context makes resuming worthwhile."],
  ["M","Since your last session, only two files changed. What's the efficient move?",["Resume and tell the agent exactly which two files changed so it re-reads them","Start a fresh session with no context","Fork the session twice","Run /compact and continue"],"Targeted refresh keeps valid context and fixes the stale part."]
 ]
}
});
