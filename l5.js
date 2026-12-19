/* Lessons for Domain 5: Context Management & Reliability */
window.L = window.L || {};
Object.assign(window.L, {
"5.1": {
 why: "Long conversations quietly lose details. The exam asks how to keep the facts that matter intact.",
 body: [
  "To keep long conversations within the context window, systems often **summarize** older turns. Each summary loses detail, and exact numbers suffer most: \"$247.83 refund promised by Dec 12\" becomes \"customer wants a refund\". After a few rounds the agent no longer knows what was promised.",
  "The fix is a **persistent case-facts block**: a small structured section (customer ID, order numbers, exact amounts, dates, commitments made, current status) that is **kept verbatim** and included in every request, separate from the summarized history.",
  "**Lost in the middle**: models attend most reliably to the **beginning and end** of long inputs; details buried in the middle are more likely to be missed. Put key findings first, use clear section headers, and don't bury critical facts in the middle of a long dump.",
  "**Trim tool output.** An order lookup that returns 40 fields when you need 5 wastes context on every call and pushes useful history out. Filter results down to relevant fields before they enter the conversation (for example in post-tool processing).",
  "In multi-agent systems, have subagents return **structured data with metadata** (values, dates, sources) instead of long prose, so downstream agents get the facts compactly."
 ],
 ex: {t: "A case-facts block kept outside the summary", code: [
  "<case_facts>",
  "customer_id: C-48213",
  "order: ORD-552301 (placed 2026-11-28)",
  "issue: duplicate charge, 2 x $89.00 on 2026-12-02",
  "promised: refund of $89.00 by 2026-12-12 (agent, turn 14)",
  "status: refund submitted, ref RF-7781",
  "</case_facts>",
  "",
  "<conversation_summary>",
  "Customer contacted support about billing; identity verified; ...",
  "</conversation_summary>"
 ], note: "The summary may compress; the case facts never do."},
 cs: {s: "Late in a long chat, a customer says \"you promised me $150 credit\". The agent, working from a summarized history, can't confirm or deny it.", w: "Stop summarizing and keep the full transcript forever.", r: "Keep a persistent case-facts block that records exact commitments, amounts and dates verbatim, and include it in every request. Summarize the rest of the history as needed."},
 q: [
  ["E","What kind of information is most at risk in progressive summarization?",["Exact numbers, dates and specific commitments","The customer's general topic","The agent's tone","The list of available tools"],"Precision is what summaries drop first."],
  ["M","Where should the most important findings go in a long prompt?",["At the start (or end), under clear headers","Spread evenly through the middle","Only in the final sentence","In a footnote"],"Use the positions models attend to most."]
 ]
},
"5.2": {
 why: "The customer-support scenario relies heavily on escalation judgment. Learn the triggers and the false signals.",
 body: [
  "**Escalate immediately** when the customer **explicitly asks for a human**. Don't first try to solve it, and don't ask why. Honoring the request is the correct behavior.",
  "**Escalate on policy gaps**: when the request isn't covered by policy, the agent shouldn't invent one. Example: policy covers price adjustments on your own site, and the customer asks you to match a competitor. Also escalate when the agent **can't make progress** after reasonable attempts.",
  "**Frustration alone isn't a trigger.** If a customer is upset but the issue is one the agent can fix, acknowledge the frustration and offer the fix. If they then ask for a person, escalate.",
  "**Sentiment scores and self-reported confidence are poor triggers.** Angry customers often have simple problems; calm ones may have complex policy cases. A model's stated confidence isn't calibrated to case complexity. Define escalation criteria explicitly in the system prompt, with a few examples.",
  "**Ambiguous identity**: if a lookup returns several possible customers, ask for another identifier (order number, email, postcode). Never pick the most likely match, since acting on the wrong account is a serious error."
 ],
 ex: {t: "Explicit escalation criteria in a system prompt", code: [
  "Escalate to a human (call escalate_to_human with a handoff summary) when:",
  "1. The customer asks for a human, manager or person. Do this immediately.",
  "2. The request needs a decision our policy doesn't cover",
  "   (e.g. matching a competitor's price, refunds outside the stated window).",
  "3. You have tried two different approaches and still can't resolve it.",
  "",
  "Do NOT escalate only because the customer is upset. Acknowledge it",
  "and resolve the issue if you can.",
  "",
  "If a lookup returns more than one customer, ask for the order",
  "number or email. Never guess which account is theirs."
 ], note: "Each trigger is observable, not a feeling or a score."},
 cs: {s: "A customer writes in capitals that their package is late again. The tracking tool shows it out for delivery today.", w: "Escalate: strong negative sentiment.", r: "Acknowledge the frustration, give the tracking update and the delivery estimate, and offer next steps. The issue is within the agent's ability; escalate only if the customer asks for a person or something outside policy comes up."},
 q: [
  ["E","A lookup by name returns three customers called Alex Kim. What should the agent do?",["Ask for another identifier such as the order number or email","Pick the most recently active account","Pick the account with the most orders","Escalate to a human immediately"],"Never guess identity; ask."],
  ["M","A frustrated customer's issue is simple and within policy. Best response?",["Acknowledge the frustration and resolve the issue, escalating only if they ask for a person","Escalate immediately because of the negative tone","Ask them to calm down before continuing","Offer a discount to end the conversation"],"Tone alone isn't a trigger."]
 ]
},
"5.3": {
 why: "Multi-agent reliability questions test whether failures are visible, informative and contained.",
 body: [
  "When a subagent fails, the coordinator needs enough information to decide what to do. Report **structured error context**: what kind of failure (timeout, permission, not found), what was attempted (the exact query or URL), any **partial results**, and possible **alternatives** (another source, a narrower query).",
  "A generic status like \"search unavailable\" hides all of that, so the coordinator can't tell whether to retry, switch source or give up.",
  "Two opposite anti-patterns. **Silent suppression**: a subagent times out and returns empty results marked as success, so the final report confidently omits a whole area. **Over-reaction**: one subagent fails and the coordinator aborts the entire job, throwing away good results.",
  "The healthy middle: subagents **retry transient failures locally**; they report upward only what they can't resolve, with context. The coordinator continues with what it has, and the final output carries **coverage annotations** that say which areas are well supported and which have gaps because a source was unavailable."
 ],
 ex: {t: "A useful subagent failure report", code: [
  "{",
  "  \"status\": \"partial_failure\",",
  "  \"failure_type\": \"timeout\",",
  "  \"attempted\": \"search: 'EU AI Act enforcement 2026' on news API (2 retries)\",",
  "  \"partial_results\": [",
  "    {\"claim\": \"...\", \"source_url\": \"https://...\", \"date\": \"2026-10-14\"}",
  "  ],",
  "  \"alternatives\": [\"official EU press releases\", \"narrow to Q4 2026\"],",
  "  \"coverage_note\": \"Enforcement actions after Oct 2026 not covered\"",
  "}"
 ], note: "The coordinator can now retry elsewhere, accept the gap, or note it in the report."},
 cs: {s: "A research report on cloud pricing says nothing about one major provider. Logs show its subagent hit an API timeout and returned an empty list with status \"ok\".", w: "Increase the subagent's timeout.", r: "Fix the error contract: failures must be reported as failures, with type, attempted query and partial results, never as empty successes. The coordinator can then retry or flag the coverage gap in the report."},
 q: [
  ["E","What should a final report say when one source was unavailable?",["Note which topic areas have gaps because of it","Nothing, to keep the report clean","Fill the gap with the model's general knowledge","Refuse to produce any report"],"Coverage annotations keep readers informed."],
  ["M","Which failures should a subagent handle itself before reporting?",["Transient ones, like a single timeout, with a brief retry","Permission errors, by trying other credentials","Every error, never reporting any","None; it should report every error at once"],"Local recovery for transient issues; escalate the rest with context."]
 ]
},
"5.4": {
 why: "The large-codebase and developer-productivity scenarios test how you keep long explorations accurate.",
 body: [
  "In long sessions, quality quietly degrades as the context fills. A telltale sign: Claude starts talking about \"typical patterns\" or generic advice instead of the **specific classes and files** it found earlier. Early findings have been pushed out or diluted.",
  "**Scratchpad files**: have Claude write key findings to a file (`notes/findings.md`) as it goes. Files survive context limits, compaction and new sessions; Claude can re-read them anytime.",
  "**Delegate investigations to subagents.** Each digs through its piece in its own context and returns a summary. The main agent keeps a lean, high-level view.",
  "**Summarize between phases.** Before starting the next phase, condense what you learned and pass that summary to the next set of subagents, instead of carrying every raw tool result forward.",
  "**Plan for crashes.** In long multi-agent runs, have each agent save its state (done, found, next) to a known location such as a manifest file. On restart, the coordinator loads the manifest and resumes instead of starting over.",
  "Use **`/compact`** in Claude Code to condense a long conversation and free space when verbose output has piled up."
 ],
 ex: {t: "A manifest for crash recovery", code: [
  "// .work/manifest.json",
  "{",
  "  \"task\": \"Map all payment flows\",",
  "  \"agents\": {",
  "    \"checkout\":      {\"status\": \"done\",        \"findings\": \".work/checkout.md\"},",
  "    \"subscriptions\": {\"status\": \"in_progress\", \"findings\": \".work/subs.md\",",
  "                      \"next\": \"trace renewal webhook handler\"},",
  "    \"refunds\":       {\"status\": \"pending\"}",
  "  },",
  "  \"summary_so_far\": \".work/summary.md\"",
  "}"
 ], note: "After a crash, the coordinator reads this and restarts only the unfinished parts."},
 cs: {s: "Three hours into mapping a legacy system, Claude's answers contradict what it said in the first hour.", w: "Keep going in the same session but ask it to be consistent.", r: "That's context degradation. Write confirmed findings to a scratchpad file, use /compact or start a fresh session that reads the file, and delegate remaining areas to subagents that return summaries."},
 q: [
  ["E","Why write findings to a scratchpad file?",["Files survive context limits and new sessions, unlike conversation memory","Files make Claude respond faster","Claude can only reason about files, not messages","It is required for plan mode"],"Persistent notes outlive the context window."],
  ["M","Before phase 2 of an investigation, what should you pass to the new subagents?",["A concise summary of phase 1's key findings","Every raw tool result from phase 1","Nothing; they should rediscover everything","The coordinator's entire conversation"],"Summaries carry knowledge without the bulk."]
 ]
},
"5.5": {
 why: "Extraction-scenario questions test whether you'd trust an average number. You shouldn't.",
 body: [
  "A headline like **\"97% accurate\"** can hide serious weak spots. The system might be 99.5% accurate on standard invoices and 70% on handwritten receipts, or perfect on totals and poor on tax IDs. Before automating, **break accuracy down by document type and by field**.",
  "Once some extractions are auto-approved, keep checking them. **Stratified random sampling** (sampling from each document type and confidence band) measures real error rates in high-confidence output and catches new kinds of errors as inputs change.",
  "Model confidence is only useful once it's **calibrated**. Compare field-level confidence with actual correctness on a **labeled validation set**, then set thresholds from that: e.g. \"auto-approve tax_id when confidence ≥ 0.92, which was 99.3% correct on validation\".",
  "Route to people anything that is **low-confidence, ambiguous, or self-contradictory** (such as a conflict_detected flag). Human attention is limited, so calibration is how you spend it where it matters."
 ],
 ex: {t: "Why averages mislead", code: [
  "Document type        Count   Accuracy",
  "Typed invoice         8,200     99.4%",
  "Scanned invoice       1,300     96.1%",
  "Handwritten receipt     500     71.8%",
  "--------------------------------------",
  "Overall              10,000     97.0%",
  "",
  "Decision: automate typed invoices; review scanned invoices",
  "below calibrated threshold; send all handwritten receipts to humans."
 ], note: "The same 97% leads to very different decisions once you segment it."},
 cs: {s: "Leadership wants to switch off human review because the extraction system is 97% accurate overall.", w: "Agree: 97% exceeds the 95% target.", r: "First measure accuracy per document type and field. Automate only segments that meet the bar, keep review for weak ones, and run ongoing stratified sampling on what's automated."},
 q: [
  ["E","What does \"stratified\" mean in stratified sampling here?",["Sampling from each document type or confidence band, not just at random overall","Sampling only the most recent documents","Sampling only low-confidence items","Sampling the same documents every week"],"Each segment gets coverage."],
  ["M","What do you need to set a trustworthy auto-approve threshold?",["A labeled validation set to compare confidence with real accuracy","The model's own description of its reliability","The average confidence across all fields","A larger model"],"Calibration needs ground truth."]
 ]
},
"5.6": {
 why: "The research scenario leans on this: keeping track of where claims come from and being honest about disagreement.",
 body: [
  "Every time findings are summarized and passed along, **attribution can fall off**. By the final report, a claim may have no traceable source. The fix is structural: represent findings as **claim–source records** (claim, source URL or document name, supporting excerpt, publication date) and carry those records through every step to the final report.",
  "When credible sources **disagree**, don't silently pick one or average them. Report both, with their sources, and say they conflict. The reader may know why one is better.",
  "Many apparent contradictions are really **differences in time**. A 2019 figure and a 2024 figure for the same market aren't in conflict; the market changed. Require **publication or collection dates** on every data point so these aren't misread.",
  "Structure reports to separate **well-established** findings (many independent sources agree) from **contested** ones.",
  "Match format to content: financial comparisons in **tables**, news developments in **prose**, technical findings as **structured lists**. One uniform format makes some content harder to read."
 ],
 ex: {t: "Claim–source records with a conflict", code: [
  "[",
  "  {\"claim\": \"Global market size: $12.4B\",",
  "   \"source\": \"Analyst Firm A, annual report\", \"url\": \"https://...\",",
  "   \"excerpt\": \"...valued at $12.4 billion...\", \"date\": \"2026-03\"},",
  "  {\"claim\": \"Global market size: $9.8B\",",
  "   \"source\": \"Industry Association B\", \"url\": \"https://...\",",
  "   \"excerpt\": \"...$9.8bn in revenue...\", \"date\": \"2026-05\",",
  "   \"note\": \"Excludes services revenue\"}",
  "]",
  "",
  "Report: \"Estimates range from $9.8B (Assoc. B, May 2026, excludes",
  "services) to $12.4B (Firm A, Mar 2026).\""
 ], note: "Both figures survive with sources, dates and a reason they differ."},
 cs: {s: "A synthesized report states \"adoption grew 40%\". Reviewers can't find which source said so, and two subagents had reported different figures.", w: "Ask the writer to add a bibliography at the end.", r: "Require subagents to return claim–source records with excerpts and dates, carry them through synthesis, and present conflicting figures side by side with attribution. A bibliography doesn't tie each claim to its source."},
 q: [
  ["E","What should every claim carry through a research pipeline?",["Its source, a supporting excerpt and a date","Only a confidence score","The subagent's name","A word count"],"Provenance travels with the claim."],
  ["M","How should financial comparisons across sources be presented?",["In a table, with sources and dates","As one long paragraph","As a single averaged figure","As bullet points without sources"],"Choose the format that fits the content."]
 ]
}
});
