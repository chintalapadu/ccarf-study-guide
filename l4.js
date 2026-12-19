/* Lessons for Domain 4: Prompt Engineering & Structured Output */
window.L = window.L || {};
Object.assign(window.L, {
"4.1": {
 why: "When output is noisy or inconsistent, the exam wants specific criteria, not adjectives like \"careful\" or \"conservative\".",
 body: [
  "Vague instructions (\"be conservative\", \"only report high-confidence issues\", \"use good judgment\") feel safe but barely change behavior, because the model has to guess what you mean. **Explicit criteria** say exactly what counts: what to report, what to skip, and how to tell them apart.",
  "Write report and skip lists. *Report*: logic errors, security issues, unhandled errors, comments that contradict the code. *Skip*: formatting, naming preferences, patterns used consistently elsewhere in the repo.",
  "**False positives are contagious.** If one category (say, style nitpicks) is wrong half the time, developers stop trusting the whole tool, including the accurate security findings. The fix is to **temporarily disable** the noisy categories, keep the precise ones running, and bring the noisy ones back once their criteria are tightened.",
  "**Define severity with examples.** \"Critical / major / minor\" means different things on different runs unless you anchor each level: \"Critical: user data exposed or money lost; e.g. SQL built from request input.\" Concrete anchors make ratings consistent."
 ],
 ex: {t: "Vague vs explicit review prompt", code: [
  "VAGUE:",
  "  Review this code. Be conservative and only flag important issues.",
  "",
  "EXPLICIT:",
  "  Report ONLY:",
  "  - Bugs that change behavior (off-by-one, wrong condition, null access)",
  "  - Security issues (injection, secrets in code, missing auth checks)",
  "  - Comments that contradict what the code does",
  "  Do NOT report: formatting, naming, or patterns used elsewhere in this repo.",
  "",
  "  Severity:",
  "  CRITICAL - data loss/exposure or money impact. e.g. query = \"...\" + req.id",
  "  MAJOR    - wrong result for some users. e.g. timezone ignored in billing date",
  "  MINOR    - edge case with workaround. e.g. empty list shows wrong message"
 ], note: "Each instruction can be checked: a reviewer could tell whether it was followed."},
 cs: {s: "Your PR bot's security findings are excellent, but its \"code smell\" findings are wrong 60% of the time. Developers now dismiss everything.", w: "Add \"only report findings you're confident about\".", r: "Turn off the code-smell category for now so trust in the precise categories recovers; rewrite that category's criteria with concrete examples, then re-enable it after measuring its precision."},
 q: [
  ["E","Why does \"be conservative\" rarely improve precision?",["It doesn't tell the model what specifically to include or exclude","The model ignores all adjectives","It makes outputs too long","It disables tool use"],"Precision comes from concrete criteria."],
  ["M","What makes a severity scale consistent across runs?",["Each level defined with explicit criteria and a concrete example","A longer list of levels","Asking for severity as a number from 1 to 100","Running at a higher temperature"],"Anchors remove interpretation drift."]
 ]
},
"4.2": {
 why: "Few-shot examples are the go-to fix for inconsistent format and ambiguous judgment calls.",
 body: [
  "**Few-shot prompting** means including a few worked examples of input and the desired output in your prompt. When instructions alone give inconsistent results, examples are usually the most effective next step, especially for **output format** and **borderline decisions**.",
  "Use **2–4 targeted examples**, not dozens. Pick them to cover the cases the model gets wrong: the ambiguous ones, the unusual layouts, the near-misses. Several near-identical examples add cost and little value.",
  "For judgment calls, include the **reasoning**: why this case was flagged and that similar-looking one wasn't. Reasoning helps the model apply the same principle to new cases instead of only matching surface features.",
  "For extraction, show **varied document formats**: an invoice with a table, one with line items in prose, one with the total in a footer. This cuts both hallucinated values and fields wrongly returned as missing.",
  "For reviews, pair an acceptable pattern with a genuine issue that looks similar. That contrast is what reduces false positives."
 ],
 ex: {t: "Few-shot with reasoning for a borderline call", code: [
  "Classify each support message as REFUND_REQUEST or NOT.",
  "",
  "Message: \"This blender broke after 2 days, I want my money back.\"",
  "Label: REFUND_REQUEST",
  "Why: explicit request for money back.",
  "",
  "Message: \"Blender broke after 2 days. Can you send a replacement?\"",
  "Label: NOT",
  "Why: asks for a replacement, not money. Route to warranty.",
  "",
  "Message: \"Broke after 2 days. What are my options?\"",
  "Label: NOT",
  "Why: no request yet; offer options rather than assuming a refund."
 ], note: "Three similar messages, three different labels; the reasoning teaches the distinction."},
 cs: {s: "An extraction prompt works on clean invoices but misses totals on invoices where the total sits in a footer note.", w: "Add \"the total can be anywhere in the document\" to the instructions.", r: "Add a few-shot example of a footer-total invoice with the correct extraction. Showing the layout works better than describing it."},
 q: [
  ["E","When are few-shot examples especially useful?",["When instructions alone give inconsistent formats or borderline decisions","Only when the model has no tools","Only for translation tasks","When you need the shortest possible prompt"],"Examples stabilize format and judgment."],
  ["M","You have 3 slots for examples. Which set is best?",["The ambiguous and unusual cases the model currently gets wrong","Three typical, easy cases","Three copies of the most common case","Random samples from production"],"Target the failure modes."]
 ]
},
"4.3": {
 why: "Structured extraction is one of the six scenarios. Schema design and tool_choice questions are frequent.",
 body: [
  "The most reliable way to get JSON that matches a schema is to **define a tool** whose `input_schema` is your target structure and have Claude call it. Claude fills in the tool's arguments, which you treat as the extracted data. This removes broken-JSON problems entirely.",
  "Make sure the tool is actually called. With one schema, **force it** (`tool_choice` with the tool's name). With several possible schemas (invoice vs receipt vs contract), use `tool_choice: any` so Claude must pick one. `auto` might return chat text instead.",
  "**Schemas guarantee shape, not truth.** A perfectly valid object can still have line items that don't sum to the total, or a date in the wrong field. You still need semantic checks (see 4.4).",
  "Design schemas to **discourage fabrication**. If information may be absent, make the field optional or nullable; a required field pressures the model to invent something. For categories, use an enum with an `\"other\"` option plus a detail string, and an `\"unclear\"` option for genuinely ambiguous inputs. State formatting rules (dates as YYYY-MM-DD, amounts as numbers) in the prompt alongside the schema."
 ],
 ex: {t: "An extraction tool designed to avoid fabrication", code: [
  "{",
  "  \"name\": \"record_invoice\",",
  "  \"description\": \"Record fields extracted from ONE invoice.\",",
  "  \"input_schema\": {",
  "    \"type\": \"object\",",
  "    \"properties\": {",
  "      \"invoice_number\": {\"type\": \"string\"},",
  "      \"due_date\": {\"type\": [\"string\", \"null\"], \"description\": \"YYYY-MM-DD, or null if not stated\"},",
  "      \"category\": {\"type\": \"string\", \"enum\": [\"software\", \"hardware\", \"services\", \"other\", \"unclear\"]},",
  "      \"category_detail\": {\"type\": [\"string\", \"null\"]},",
  "      \"stated_total\": {\"type\": \"number\"},",
  "      \"line_items\": {\"type\": \"array\", \"items\": {\"type\": \"object\",",
  "        \"properties\": {\"desc\": {\"type\": \"string\"}, \"amount\": {\"type\": \"number\"}}}}",
  "    },",
  "    \"required\": [\"invoice_number\", \"stated_total\", \"line_items\", \"category\"]",
  "  }",
  "}"
 ], note: "Nullable due_date stops invented dates; other and unclear give honest escape hatches."},
 cs: {s: "Extracted contracts all have a `termination_date`, but legal finds that a third of them are invented. The schema marks it as a required string.", w: "Tell the model \"never invent dates\".", r: "Make `termination_date` nullable or optional. The required field forced the model to put something there; allowing null removes the pressure to fabricate."},
 q: [
  ["E","What problem does tool-based structured output solve completely?",["Malformed JSON syntax","Values in the wrong field","Fabricated values","Totals that don't add up"],"Syntax yes; meaning no."],
  ["M","An input could be any of three document types, each with its own extraction tool. Which `tool_choice`?",["`any`","`auto`","Force the most common tool","`none`"],"any forces a tool call but lets Claude pick the right schema."]
 ]
},
"4.4": {
 why: "Questions here test when retrying helps, when it can't, and how to make the model check its own numbers.",
 body: [
  "After extraction, **validate** in code: schema checks, required business fields, cross-field consistency. When something fails, retry **with feedback**: send the original document, the previous output and the **specific** errors (\"line_items sum to 1,180 but stated_total is 1,280\"). A blind retry of the same request often repeats the same mistake.",
  "Know when retries are pointless. They fix **format and structure** errors and careless misreads. They cannot fix **missing information**: if the document never states a due date, five retries will either keep failing or invent one. Return null and flag for human review instead.",
  "Build **self-checks** into the schema. Ask for `calculated_total` (sum of line items) alongside `stated_total`, so a discrepancy is visible. Add a `conflict_detected` flag for documents that contradict themselves (two different totals). Your code can then route these automatically.",
  "For review systems, add a **`detected_pattern`** field to each finding (\"unchecked-null\", \"sql-concat\"). When developers dismiss findings, you can see which patterns are generating false positives and fix those criteria."
 ],
 ex: {t: "Retry with specific feedback", code: [
  "def extract_with_retry(doc, max_attempts=3):",
  "    feedback = None",
  "    for _ in range(max_attempts):",
  "        out = extract(doc, feedback)          # tool_use call",
  "        errors = validate(out)",
  "        if not errors:",
  "            return out",
  "        if all(e.kind == \"absent_in_source\" for e in errors):",
  "            return flag_for_review(out, errors)  # retry can't help",
  "        feedback = {\"previous_output\": out,",
  "                    \"errors\": [e.message for e in errors]}",
  "    return flag_for_review(out, errors)",
  "",
  "# validate() might report:",
  "#  \"calculated_total 1180.00 != stated_total 1280.00\"",
  "#  \"due_date '31/02/2026' is not a valid date\""
 ], note: "Feedback is specific; absent data short-circuits to human review."},
 cs: {s: "A pipeline retries extraction up to 10 times whenever `po_number` is empty. Logs show many documents simply have no PO number, and some retries return a made-up one.", w: "Increase the retries to 15 and lower the temperature.", r: "Stop retrying when the information isn't in the source. Make `po_number` nullable, accept null, and flag those documents for review. Retries can't create missing data, and pushing for it causes fabrication."},
 q: [
  ["E","What should a retry request include?",["The original document, the failed output and the specific validation errors","Only the instruction \"try again\"","A higher temperature setting","A different, unrelated example"],"Specific errors guide the fix."],
  ["M","Why extract `calculated_total` alongside `stated_total`?",["To expose discrepancies automatically for review","To halve the number of fields","Because schemas require two totals","To make the output longer"],"Self-checks make errors visible in code."]
 ]
},
"4.5": {
 why: "Batch questions usually hinge on one thing: does anyone need the answer right now?",
 body: [
  "The **Message Batches API** processes large numbers of requests asynchronously at roughly **50% of the normal price**. The trade-off: results can take **up to 24 hours**, and there is **no latency guarantee**.",
  "Use batches for work nobody is waiting on: overnight report generation, weekly audits, back-filling extraction on an archive, nightly test generation. Don't use them for anything blocking: pre-merge checks, live chat, a user waiting for a page.",
  "Each request in a batch is a single, independent Messages call. You **can't run a multi-turn tool loop inside one batch request**; agentic work needing several rounds of tool calls belongs in the normal API.",
  "Every request gets a **`custom_id`** you choose. Results come back with it, possibly in a different order, so use it to match results to source documents. When some fail (for example a document too long for context), resubmit **only those**, fixed (chunked).",
  "Before sending 100,000 documents, **refine the prompt on a small sample**. A flawed prompt at batch scale wastes a day and the budget.",
  "Scheduling to a deadline: worst-case delivery = time waiting for the next submission + up to 24h processing. With a 30-hour deadline, submit at least every 6 hours."
 ],
 ex: {t: "Creating a batch and handling results (Python SDK)", code: [
  "batch = client.messages.batches.create(requests=[",
  "    {\"custom_id\": f\"doc-{d.id}\",",
  "     \"params\": {\"model\": MODEL, \"max_tokens\": 2048,",
  "                \"tools\": [RECORD_INVOICE],",
  "                \"tool_choice\": {\"type\": \"tool\", \"name\": \"record_invoice\"},",
  "                \"messages\": [{\"role\": \"user\", \"content\": d.text}]}}",
  "    for d in documents])",
  "",
  "# later, once processing has ended",
  "failed = []",
  "for r in client.messages.batches.results(batch.id):",
  "    if r.result.type == \"succeeded\":",
  "        save(r.custom_id, r.result.message)",
  "    else:",
  "        failed.append(r.custom_id)",
  "# resubmit only `failed`, e.g. after chunking long documents"
 ], note: "custom_id is the join key; resubmit failures only."},
 cs: {s: "A team wants to save money by moving its pre-merge AI code review (developers wait on it) to the Batches API.", w: "Good idea: 50% savings.", r: "Not for a blocking check. Batches have no latency guarantee and can take up to 24 hours. Keep pre-merge review on the normal API; move non-blocking work (such as nightly full-repo audits) to batches."},
 q: [
  ["E","Roughly how much cheaper is the Message Batches API than standard calls?",["About 50%","About 10%","About 90%","It costs the same"],"Half price in exchange for latency."],
  ["M","How do you match batch results to your source documents?",["By the custom_id you assigned to each request","By the order results are returned in","By comparing output text to inputs","By timestamps on each result"],"Results may come back in any order."]
 ]
},
"4.6": {
 why: "Self-review vs independent review is a favorite exam distinction.",
 body: [
  "A model reviewing code **in the same session that wrote it** carries its own reasoning forward: the assumptions that led to a bug also make the bug look correct. Telling it to \"review critically\" helps little.",
  "An **independent instance**, a fresh session with no generation history, sees only the code and the criteria. It is much more likely to question decisions. This beats self-review instructions and longer self-reflection in the same context.",
  "Structure large reviews in **multiple passes**: a focused **per-file** pass for local issues, then a **cross-file** pass for integration (interfaces, data flow, consistency). This avoids attention dilution and the contradictory findings a single giant pass produces.",
  "Add a **verification pass** that attaches a confidence level to each finding. Once you calibrate those levels against labeled examples, route high-confidence findings straight to developers and low-confidence ones to a human reviewer, so human time goes where it's needed."
 ],
 ex: {t: "Generate, then review independently (illustrative)", code: [
  "# Session A: generate",
  "code = run_session(\"Implement rate limiting per CLAUDE.md standards\")",
  "",
  "# Session B: brand-new context, no access to A's reasoning",
  "findings = run_session(",
  "    \"Review this diff against review-criteria.md. \"",
  "    \"For each finding give file, line, severity, confidence (high/medium/low).\",",
  "    attachments=[code.diff, \"review-criteria.md\"])",
  "",
  "auto_post([f for f in findings if f.confidence == \"high\"])",
  "human_queue([f for f in findings if f.confidence != \"high\"])"
 ], note: "Independence comes from the fresh context, not from a different prompt."},
 cs: {s: "Your generation agent ends with \"Now carefully review your own code for bugs.\" It almost never finds any, yet QA keeps finding them.", w: "Turn on extended thinking for the self-review step.", r: "Use a separate, independent review instance without the generation context. Self-review inherits the original reasoning; more thinking in the same context doesn't remove that bias."},
 q: [
  ["E","What is the main weakness of self-review in the same session?",["The model keeps the reasoning that produced the code, so it's less likely to question it","It uses more tokens than any other approach","Models can't read code they wrote","It requires the Batches API"],"Shared context means shared blind spots."],
  ["M","What does the cross-file pass focus on?",["How files interact: interfaces, data flow and consistency","Formatting inside each file","Re-checking every per-file finding line by line","Spelling in comments"],"Local issues are handled per file; the cross-file pass looks at integration."]
 ]
}
});
