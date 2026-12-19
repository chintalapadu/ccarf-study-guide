/* Lessons for Domain 2: Tool Design & MCP Integration */
window.L = window.L || {};
Object.assign(window.L, {
"2.1": {
 why: "When an agent picks the wrong tool, the first suspect on the exam is almost always the tool description.",
 body: [
  "Claude chooses tools mainly by reading their **names and descriptions**. A one-line description like \"Gets customer data\" leaves Claude guessing, especially when two tools sound alike. Good descriptions read like documentation for a new teammate.",
  "A strong description covers: **what the tool does**, **what inputs it expects** (with formats and examples), **what it returns**, **edge cases** (what happens with no match), and **when to use a different tool instead**. That last part is what separates similar tools.",
  "If tools overlap no matter how you word them, **change the tools**: rename them to say what they do and split catch-all tools into focused ones. `analyze_document` is vague; `extract_data_points`, `summarize_content` and `verify_claim_against_source` are clear.",
  "Also check the **system prompt**. An instruction like \"always search the knowledge base when an account is mentioned\" can override even perfect tool descriptions, because it fires on a keyword. When routing is wrong despite good descriptions, look for these conflicts.",
  "Order of fixes the exam expects: improve descriptions first (cheap, targeted). Classifiers, extra routing layers or merging tools come later, if ever."
 ],
 ex: {t: "Weak vs strong tool definitions", code: [
  "// Weak - two tools that look the same to Claude",
  "{\"name\": \"get_customer\", \"description\": \"Retrieves customer information\"}",
  "{\"name\": \"lookup_order\", \"description\": \"Retrieves customer information\"}",
  "",
  "// Strong",
  "{",
  "  \"name\": \"lookup_order\",",
  "  \"description\": \"Look up ONE order by order number (format ORD-123456). Returns status, items, totals, ship and delivery dates. Use for questions about a specific purchase. For account details (email, address, plan) use get_customer instead. Returns found=false if the number doesn't exist.\",",
  "  \"input_schema\": {\"type\": \"object\",",
  "    \"properties\": {\"order_number\": {\"type\": \"string\", \"pattern\": \"^ORD-[0-9]{6}$\"}},",
  "    \"required\": [\"order_number\"]}",
  "}"
 ], note: "The strong version says what, inputs, outputs, edge case, and when to use the other tool."},
 cs: {s: "A research agent has `analyze_content` and `analyze_document`. It uses them interchangeably and results are inconsistent.", w: "Add few-shot examples showing which to use when.", r: "Rename and split the tools by purpose (for example `extract_data_points` and `summarize_content`) and write descriptions that state when to use each. Overlapping tools are a design problem; examples only paper over it."},
 q: [
  ["E","Which element most helps Claude choose between two similar tools?",["A description saying when to use this tool instead of the other one","A shorter tool name","Listing the tool first in the array","Adding more optional parameters"],"Explicit boundaries resolve overlap."],
  ["M","A catch-all `analyze_document` tool gets used for everything, often wrongly. Best redesign?",["Split it into focused tools such as extract_data_points, summarize_content and verify_claim_against_source","Add a `mode` parameter with ten options","Write a longer description listing every use case","Remove it and let Claude work without a tool"],"Focused tools with clear names are easier to select correctly."]
 ]
},
"2.2": {
 why: "Error handling questions test whether the agent gets enough information to recover the right way: retry, explain, ask, or escalate.",
 body: [
  "MCP tools report failure by setting `isError: true` in their result. The tool's error is returned to Claude as information, not thrown away, so Claude can reason about what to do next. What you put in that error decides how well it recovers.",
  "A generic \"Operation failed\" tells Claude nothing: was it a network blip (try again), bad input (fix and retry), no permission (stop), or a business rule (explain to the customer)? Return **structured metadata**: an `errorCategory` (transient, validation, permission, business), an `isRetryable` flag, and a plain-language explanation.",
  "**Transient** errors (timeouts, rate limits) are usually retryable, and ideally handled close to the source: a subagent retries once or twice itself and only reports upward if it still fails. **Validation** errors need corrected input. **Permission** and **business-rule** errors (\"refund exceeds 30-day window\") are not retryable; the agent should explain or escalate.",
  "A subtle but frequently tested case: **empty is not an error, and an error is not empty.** \"Searched successfully, no customer has that email\" is a valid result. \"Couldn't reach the database\" is a failure. If both return `[]`, the agent may tell a customer they have no account during an outage."
 ],
 ex: {t: "A structured MCP error result", code: [
  "{",
  "  \"isError\": true,",
  "  \"content\": [{",
  "    \"type\": \"text\",",
  "    \"text\": \"{\\\"errorCategory\\\": \\\"business\\\", \\\"isRetryable\\\": false, \\\"message\\\": \\\"Order ORD-552301 was delivered 45 days ago; refunds are limited to 30 days.\\\", \\\"customerSafeMessage\\\": \\\"This order is outside our 30-day refund window.\\\"}\"",
  "  }]",
  "}",
  "",
  "// Valid empty result: NOT an error",
  "{\"content\": [{\"type\": \"text\", \"text\": \"{\\\"matches\\\": []}\"}]}"
 ], note: "Category plus retryable plus explanation lets Claude choose: retry, fix, explain or escalate."},
 cs: {s: "Your agent sometimes loops, calling `process_refund` again and again for orders outside the refund window.", w: "Add a retry limit of 3 to the agent loop.", r: "Return a structured business-rule error with `isRetryable: false` and a clear explanation. The agent then stops and explains the policy to the customer. A retry cap just hides the problem after three wasted calls."},
 q: [
  ["E","Which error category fits \"API rate limit exceeded, try again in 2 seconds\"?",["Transient (retryable)","Validation (not retryable)","Business rule (not retryable)","Permission (not retryable)"],"Rate limits clear with time."],
  ["M","Where should a research subagent handle a one-off network timeout?",["Locally, with a brief retry, escalating only if it keeps failing","Always pass it to the coordinator immediately","Abort the entire research task","Ignore it and return empty results"],"Recover locally from transient errors; propagate only what you can't resolve."]
 ]
},
"2.3": {
 why: "Too many tools, or the wrong tools in the wrong agent, is a classic cause of misbehavior in multi-agent scenarios.",
 body: [
  "Every extra tool is another option Claude must weigh. With 18 tools, selection accuracy drops and agents drift out of their role: a synthesis agent with a web search tool starts researching instead of writing. Give each agent **only the tools its role needs**, typically around 4–5.",
  "Prefer **constrained tools** over generic ones. A `fetch_url` tool can fetch anything; a `load_document` tool that accepts only approved document IDs or validated URLs is safer and easier to use correctly. If a role genuinely needs occasional cross-role help, give it a narrow tool (for example `verify_fact` that checks one claim) rather than the full toolkit.",
  "`tool_choice` controls whether and which tool Claude must call:",
  "`{\"type\": \"auto\"}` (default): Claude may call a tool or just reply with text. `{\"type\": \"any\"}`: Claude must call some tool but chooses which, useful when you always want structured output but have several schemas. `{\"type\": \"tool\", \"name\": \"extract_metadata\"}`: Claude must call that exact tool, useful for a required first step. `{\"type\": \"none\"}`: no tools this turn.",
  "Pattern for ordered pipelines: **force** the first step with a named tool_choice, then relax to `auto` or `any` for later steps in follow-up requests."
 ],
 ex: {t: "tool_choice options", code: [
  "# Must run extract_metadata first",
  "resp = client.messages.create(model=MODEL, max_tokens=1024, tools=TOOLS,",
  "    tool_choice={\"type\": \"tool\", \"name\": \"extract_metadata\"},",
  "    messages=messages)",
  "",
  "# Next turn: must use some tool, Claude picks which",
  "tool_choice={\"type\": \"any\"}",
  "",
  "# Normal conversation: tool or text, Claude decides",
  "tool_choice={\"type\": \"auto\"}"
 ], note: "\"auto\" can return plain text. If a tool call is required, use \"any\" or a forced tool."},
 cs: {s: "You classify incoming documents with one of three extraction tools (invoice, receipt, contract). Occasionally Claude replies in plain text instead of calling any tool.", w: "Force the invoice tool, since invoices are the most common.", r: "Set `tool_choice` to `any`: Claude must call one of the three tools but still chooses the right schema for each document. Forcing one tool would mis-extract receipts and contracts."},
 q: [
  ["E","What does `tool_choice: {\"type\": \"auto\"}` allow?",["Claude may call a tool or reply with plain text","Claude must call exactly one tool","Claude must call every tool once","Claude cannot call any tools"],"auto is optional tool use."],
  ["M","A synthesis agent occasionally needs to check a single fact. What is the best tooling?",["A narrow verify_fact tool scoped to that need","The full web research toolkit","No tools; it must ask the coordinator every time","Access to all tools of every other agent"],"Give a scoped tool for a frequent narrow need."]
 ]
},
"2.4": {
 why: "MCP configuration questions are about scope (team vs personal), secrets, and getting Claude to actually use the tools you add.",
 body: [
  "The **Model Context Protocol (MCP)** connects Claude to external systems through servers that expose **tools** (actions), **resources** (readable data) and **prompts**. Claude Code can connect to many servers at once; tools from all of them are discovered when the session connects and are available together.",
  "Where you configure a server decides who gets it. **Project scope**: `.mcp.json` at the repo root, committed to git, so the whole team gets the same servers. **User scope**: `~/.claude.json`, only on your machine, for personal or experimental servers. (There is also a local scope for one project on your machine only.)",
  "Never commit secrets. `.mcp.json` supports **environment variable expansion** like `${GITHUB_TOKEN}`, so the file is shareable and each developer supplies their own token.",
  "**Resources** are underused: exposing a catalog (open issues, doc tree, database schema) as a resource lets Claude see what exists without many exploratory tool calls.",
  "Build or buy? For standard systems (GitHub, Jira, Slack), use an established community or vendor server. Build custom servers for team-specific systems. If Claude ignores your custom tool in favor of a built-in one like Grep, **improve its description** to say what it does better."
 ],
 ex: {t: "A shareable project .mcp.json", code: [
  "{",
  "  \"mcpServers\": {",
  "    \"github\": {",
  "      \"command\": \"npx\",",
  "      \"args\": [\"-y\", \"@modelcontextprotocol/server-github\"],",
  "      \"env\": { \"GITHUB_PERSONAL_ACCESS_TOKEN\": \"${GITHUB_TOKEN}\" }",
  "    },",
  "    \"internal-docs\": {",
  "      \"type\": \"http\",",
  "      \"url\": \"https://docs.internal.example.com/mcp\"",
  "    }",
  "  }",
  "}",
  "",
  "# Or add it from the CLI",
  "claude mcp add --scope project github -- npx -y @modelcontextprotocol/server-github"
 ], note: "Committed to git, no secret in the file: each developer exports GITHUB_TOKEN."},
 cs: {s: "You want to try an experimental MCP server for your own note-taking app without affecting teammates.", w: "Add it to the project's .mcp.json and tell people to ignore it.", r: "Add it at user scope (`~/.claude.json`). Personal and experimental servers stay on your machine; the project file is for servers the whole team should share."},
 q: [
  ["E","Which file holds MCP servers just for you, across your projects?",["`~/.claude.json`","`.mcp.json` in the repo","`CLAUDE.md`","`.claude/rules/mcp.md`"],"User scope lives in your home directory."],
  ["M","What is an MCP resource best used for?",["Exposing read-only catalogs like issue lists or schemas so Claude needs fewer exploratory calls","Running destructive actions safely","Storing API tokens securely","Replacing tool descriptions"],"Resources give context without tool calls."]
 ]
},
"2.5": {
 why: "Claude Code's built-in tools are the everyday building blocks; the exam checks you pick the right one and explore efficiently.",
 body: [
  "**Grep** searches inside files for text or patterns: function names, error messages, imports, TODOs. **Glob** finds files by path pattern: `**/*.test.tsx`, `src/**/config.*`. Mixing these up is a common trap: \"files named X\" means Glob; \"files containing X\" means Grep.",
  "**Read** loads a file's contents. **Write** replaces a whole file. **Edit** changes a specific piece of text, and it needs an anchor string that appears **exactly once**. If the anchor is repeated, first try a longer unique anchor; if that isn't possible, Read the file and Write the full corrected version.",
  "Explore **incrementally**, the way an engineer would: Grep for the entry point, Read that file, follow its imports, and read further only where the trail leads. Reading every file first floods the context with irrelevant code and leaves less room for reasoning.",
  "To trace usage through wrapper modules, first find every name a function is exported or re-exported under, then Grep for each of those names. A single Grep for the original name misses calls through aliases."
 ],
 ex: {t: "Tracing a bug incrementally", code: [
  "1. Grep  \"applyDiscount\"           -> found in src/checkout/pricing.ts",
  "2. Read  src/checkout/pricing.ts    -> exported as applyDiscount;",
  "                                       re-exported in src/lib/index.ts as discount",
  "3. Grep  \"discount(\"               -> called from cart.ts and promo.ts",
  "4. Read  src/checkout/cart.ts       -> bug: discount applied before tax",
  "5. Edit  cart.ts (unique anchor)    -> fix",
  "6. Glob  **/pricing*.test.ts        -> find tests, Read, add a case"
 ], note: "Each step is driven by what the last one found; nothing is read \"just in case\"."},
 cs: {s: "Claude needs to update a config value that appears in three identical blocks in the same file, and only the second block should change.", w: "Use Edit with the value as the anchor.", r: "The anchor isn't unique, so Edit fails or picks the wrong match. Include enough surrounding lines to make it unique; if that's impossible, Read the file and Write the corrected whole file."},
 q: [
  ["E","Which tool finds every file that imports `lodash`?",["Grep","Glob","Write","Edit"],"Imports are file content, so Grep."],
  ["M","Why build understanding incrementally rather than reading the whole repo first?",["It keeps context focused on relevant code and leaves room for reasoning","Reading many files is not allowed by Claude Code","Grep only works after Read has been used","Incremental reading makes files load faster"],"Context is a budget; spend it on what matters."]
 ]
}
});
