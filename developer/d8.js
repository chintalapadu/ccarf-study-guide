(window.DOMS = window.DOMS || []).push({id:8,name:"Tools and MCP",short:"Tools & MCP",w:10,ts:[
{id:"8.1",t:"Tool Design and Response Shaping",
 why:"Well-designed tools decide whether an agent picks the right action and understands the result.",
 body:[
  "**Schemas**: name parameters clearly, use types, enums and formats, mark what's required, and keep inputs minimal. **Descriptions** are what Claude reads to choose: say what the tool does, when to use it (and when to use another tool instead), the input formats, and what it returns.",
  "**Shape responses** for the model: return the fields the task needs, concise and labeled, not a 40-field raw API dump. Offer a parameter for detail level when needed. Large results should be paginated or summarized, with identifiers the agent can use in follow-up calls.",
  "**Errors**: return them as structured, actionable results (`is_error: true` on the tool result, with a category, whether it's retryable, and what to do next), not stack traces. Distinguish \"no results\" from \"failed\".",
  "**Approval patterns**: for consequential tools (send, pay, delete), require confirmation: a draft-then-confirm pair of tools, a human approval step, or a hook that pauses for approval."
 ],
 ex:{t:"A well-shaped tool and result",code:[
  "{",
  "  \"name\": \"search_orders\",",
  "  \"description\": \"Find a customer's orders by email or order ID. Use for order status, items and delivery questions. For billing disputes use get_invoice. Returns up to 10 orders, newest first.\",",
  "  \"input_schema\": {\"type\": \"object\", \"properties\": {",
  "     \"email\": {\"type\": \"string\", \"format\": \"email\"},",
  "     \"order_id\": {\"type\": \"string\", \"pattern\": \"^ORD-[0-9]{6}$\"},",
  "     \"status\": {\"type\": \"string\", \"enum\": [\"open\", \"shipped\", \"delivered\", \"returned\"]}}}",
  "}",
  "",
  "// Result returned to Claude (concise, labeled):",
  "{\"orders\": [{\"id\": \"ORD-552301\", \"status\": \"shipped\",",
  "  \"eta\": \"2026-12-23\", \"items\": 3}], \"more\": false}"
 ],note:"Clear when-to-use guidance in, concise labeled data out."},
 cs:{s:"An agent struggles after calling `get_account`, which returns a 12 KB JSON blob of every field, and often misreads the plan tier.",w:"Tell the agent to read the JSON more carefully.",r:"Shape the response: return the handful of fields the task needs (tier, status, renewal date), clearly labeled, with an option for more detail. Smaller, focused results improve accuracy and save context."},
 c:["Clear schemas: types, enums, formats, required fields.","Descriptions: what, when (and when not), inputs, outputs.","Return concise, labeled, task-relevant fields; paginate.","Structured, actionable errors; empty is not failed.","Approval patterns for consequential tools."],
 x:["Raw API dumps as tool results.","Vague descriptions for similar tools.","Stack traces as error messages."],
 q:[
  ["E","What does Claude rely on most to choose a tool?",["Its name and description","The order tools are listed in","The tool's latency","The size of its schema"],"Descriptions drive selection."],
  ["E","How should a tool report that a database was unreachable?",["A structured error result marked as an error, with category and retryability","An empty list","A stack trace","A success with no data"],"Failure must be distinguishable."],
  ["M","Why trim tool results to relevant fields?",["Less noise improves accuracy and saves context","The API rejects large results","It enables streaming","It hides data from logs"],"Focus helps the model."],
  ["M","A `send_payment` tool exists. Which pattern adds safety?",["Draft-then-confirm with human approval before execution","A longer description","Calling it twice to be sure","Hiding it from the tool list"],"Approval for consequential actions."],
  ["H","Two tools, `lookup_customer` and `find_user`, are often confused. Best fix?",["Rewrite descriptions to state when to use each, or merge them if they overlap","Add few-shot examples only","Rename one to `tool2`","Increase temperature"],"Disambiguate or consolidate."]]},
{id:"8.2",t:"MCP Server Development and Integration",
 why:"Questions cover MCP primitives, transports and authentication, and how servers plug into Claude apps, Claude Code and the API.",
 body:[
  "The **Model Context Protocol** standardizes how applications expose capabilities to models. A server offers three primitives. **Tools**: actions the model can call (model-controlled). **Resources**: readable data such as files, records or schemas, which the application or user selects for context. **Prompts**: reusable templates the user can invoke.",
  "**Transports**: **stdio** for local servers launched as a subprocess (simple, runs on the user's machine), and **Streamable HTTP** for remote servers reached over the network (shared, centrally hosted). Older SSE-based remote setups are being replaced by Streamable HTTP.",
  "**Authentication** for remote servers uses **OAuth**, so users grant scoped access without sharing passwords; servers must validate tokens and enforce per-user permissions. Local stdio servers often take credentials from environment variables.",
  "Integration: Claude Code reads servers from `.mcp.json` (project) or user config; Claude apps add remote servers as connectors; the API can connect to remote MCP servers via the MCP connector. Design MCP tools with the same rules as any tool: good descriptions, concise results, structured errors."
 ],
 ex:{t:"A minimal MCP server (Python SDK, illustrative)",code:[
  "from mcp.server.fastmcp import FastMCP",
  "",
  "mcp = FastMCP(\"inventory\")",
  "",
  "@mcp.tool()",
  "def check_stock(sku: str) -> dict:",
  "    \"\"\"Return on-hand quantity and warehouse for one SKU (format ABC-1234).\"\"\"",
  "    return {\"sku\": sku, \"on_hand\": 42, \"warehouse\": \"DAL-2\"}",
  "",
  "@mcp.resource(\"inventory://warehouses\")",
  "def warehouses() -> str:",
  "    \"\"\"List of warehouses and their codes.\"\"\"",
  "    return \"DAL-2: Dallas\\nATL-1: Atlanta\"",
  "",
  "if __name__ == \"__main__\":",
  "    mcp.run()            # stdio by default; use HTTP transport for remote"
 ],note:"Tools act, resources inform, prompts template. stdio is local; Streamable HTTP is remote."},
 cs:{s:"A team wants 200 employees to use the same internal-docs MCP server from Claude, with access matching each person's permissions.",w:"Ship a stdio server to every laptop with a shared service account.",r:"Host a remote server over Streamable HTTP with OAuth, so each user authenticates and the server enforces their own permissions. Shared service accounts break per-user access control."},
 c:["Primitives: tools (actions), resources (data), prompts (templates).","stdio for local; Streamable HTTP for remote.","OAuth for remote auth; enforce per-user permissions.","Claude Code uses .mcp.json; apps use connectors; the API has an MCP connector.","Apply tool-design rules to MCP tools."],
 x:["Shared service accounts for per-user data.","Exposing read-only reference data as tools instead of resources.","Ignoring auth on remote servers."],
 q:[
  ["E","Which MCP primitive represents an action the model can call?",["Tool","Resource","Prompt","Transport"],"Tools act."],
  ["E","Which transport fits a local server launched by the client?",["stdio","Streamable HTTP","WebRTC","FTP"],"Local subprocess."],
  ["M","A database schema should be readable as context without the model calling an action. Which primitive?",["Resource","Tool","Prompt","Hook"],"Resources expose data."],
  ["M","How should a remote MCP server authenticate users?",["OAuth with scoped tokens, enforcing per-user permissions","A shared password in the URL","No auth on internal networks","The model's API key"],"Standard, scoped, per user."],
  ["H","Where does Claude Code read team-shared MCP server configuration?",["`.mcp.json` in the project","CLAUDE.md","settings.local.json only","The system prompt"],"Project-scoped config."]]},
{id:"8.3",t:"Capability Mechanism Selection",
 why:"Given a need, choose among built-in tools, custom tools, Skills and MCP servers.",
 body:[
  "**Built-in tools** (provided by the platform, such as web search, code execution, file reading and editing in Claude Code): use them first when they do the job; no code to maintain.",
  "**Custom tools** (defined in your API request and executed by your code): use when the capability is specific to one application, such as calling your internal order API from your own app.",
  "**MCP servers**: use when the capability should be **reusable across many clients** (Claude Code, Claude apps, other agents) or maintained by a different team, or when an existing community or vendor server already covers a standard system.",
  "**Skills**: use when what's missing is **know-how**: instructions, templates, scripts and references for doing a kind of task well (how to build a report, how to write migrations). Skills package procedure; tools and MCP provide access and actions. They combine: a Skill can tell Claude how to use an MCP server's tools well."
 ],
 ex:{t:"Picking the mechanism",code:[
  "Need current info from the public web           -> built-in web search",
  "Your app must call your private pricing API     -> custom tool (your code)",
  "Every team's agents and Claude Code need Jira   -> MCP server (existing one)",
  "Internal wiki used from Claude app + Code + bots -> MCP server (build it)",
  "\"How we write quarterly reviews\", with template -> Skill",
  "Run analysis on an uploaded CSV                 -> built-in code execution"
 ],note:"Built-in if it exists; custom for one app; MCP for reuse; Skill for know-how."},
 cs:{s:"Three teams each wrote their own custom tool to query the same internal knowledge base, with inconsistent behavior and triple the maintenance.",w:"Standardize the three custom tools' descriptions.",r:"Build one MCP server for the knowledge base that all clients use, owned by one team. MCP is the mechanism for capabilities shared across many clients."},
 c:["Built-in tools first when they fit.","Custom tools for app-specific actions.","MCP for capabilities reused across clients or teams.","Skills for procedural know-how.","Skills and tools combine."],
 x:["Re-implementing a built-in capability.","Duplicated custom tools across teams instead of MCP.","Using a tool when what's missing is instructions (a Skill)."],
 q:[
  ["E","What does a Skill primarily add?",["Know-how: instructions, templates and scripts for a kind of task","Network access to a database","A new model","An API key"],"Procedure, not access."],
  ["E","You need public web results. First choice?",["The built-in web search tool","A custom scraping tool","A new MCP server","A Skill"],"Use built-ins when they fit."],
  ["M","An internal API is needed only by one backend service's Claude integration. Best mechanism?",["A custom tool defined in that service","A public MCP server","A Skill","A Claude Code plugin"],"Single-app scope."],
  ["M","Many clients across teams need the same CRM access. Best mechanism?",["An MCP server","A custom tool copied into each app","A Skill","Memory"],"Shared across clients."],
  ["H","Agents have Jira access via MCP but create poorly structured tickets. What adds the missing piece?",["A Skill describing how to write tickets well, using the Jira tools","Another MCP server","A bigger model","More API keys"],"The gap is know-how, not access."]]}
]});
