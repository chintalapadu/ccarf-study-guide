(window.DOMS = window.DOMS || []).push({id:2,name:"Output Evaluation and Quality Control",short:"Output evaluation",w:20,ts:[
{id:"2.1",t:"Output Evaluation and Fitness for Purpose",
 why:"This is the heaviest domain. Its core skill is deciding whether an output is ready to use, needs revision, or needs a person to fix it.",
 body:[
  "Claude writes fluent, confident text whether or not it is correct. Treat every output as a **draft until checked**. Judge it against three things: the **requirements** (did it do what was asked?), the **source material** (does it match the facts?) and **professional standards** (would a competent colleague sign it off?).",
  "Check **accuracy** (facts, figures, names, dates), **completeness** (every requirement covered, nothing important missing), and **relevance** (focused on what the reader needs, no padding or off-topic sections).",
  "Then classify. **Ready to use**: meets requirements, checked against sources. **Needs revision**: right direction, fixable with another prompt (missing a section, wrong tone). **Needs human correction**: errors Claude can't be relied on to fix itself, such as judgment calls, specialist accuracy, or facts it doesn't have.",
  "Fitness for purpose depends on **use**. A brainstorm list for an internal meeting can be rough; a client proposal must be precise. The same output can be ready for one purpose and not for another."
 ],
 ex:{t:"A quick fitness-for-purpose check",code:[
  "Requirement check",
  "  [ ] Every item in the brief is addressed",
  "  [ ] Length, format and audience match",
  "Accuracy check",
  "  [ ] Figures, names and dates match the source",
  "  [ ] Claims are supported or clearly marked as opinion",
  "Relevance check",
  "  [ ] Nothing off-topic or padded",
  "",
  "Verdict:  READY  |  NEEDS REVISION (re-prompt)  |  NEEDS HUMAN CORRECTION"
 ],note:"The verdict also depends on where the output is going."},
 cs:{s:"Claude drafts a client-facing proposal. It reads well, covers every section, but states your delivery time as 2 weeks; the source says 6.",w:"Ready to use: it's complete and well written.",r:"Not ready. An accuracy error in a client commitment means it needs correction and a full check against the source before sending. Polish doesn't equal correctness."},
 c:["Treat output as a draft until checked.","Judge against requirements, sources and professional standards.","Check accuracy, completeness and relevance.","Classify: ready, needs revision, or needs human correction."],
 x:["Mistaking fluent writing for correct writing.","Checking only the first part of a long output.","Applying the same bar to an internal brainstorm and a client deliverable."],
 q:[
  ["E","Why should every Claude output be treated as a draft until checked?",["Claude writes confidently whether or not the content is correct","Claude always makes mistakes","Drafts can't be shared","Claude asks for checks itself"],"Fluency isn't evidence of accuracy."],
  ["E","An output has the right content but is twice the requested length. Classification?",["Needs revision","Ready to use","Needs human correction","Should be discarded"],"A re-prompt with a length limit fixes it."],
  ["M","Which belongs in a completeness check?",["Confirming every requirement in the brief was addressed","Counting adjectives","Checking the font","Asking whether Claude enjoyed the task"],"Completeness means nothing required is missing."],
  ["M","A legal clause comparison looks plausible but needs a specialist's judgment on enforceability. Classification?",["Needs human correction by a qualified person","Ready to use","Needs revision via a re-prompt","Ready once reformatted"],"Specialist judgment calls need people."],
  ["H","The same market summary is reviewed for two uses: an internal brainstorm and an investor update. What's true?",["It may be fit for the brainstorm but not for the investor update without verification","It's fit for both or neither","Investor updates need less checking","Fitness doesn't depend on audience"],"Fitness depends on the use and its stakes."]]},
{id:"2.2",t:"Hallucination Detection and Verification",
 why:"Spotting invented facts before they reach someone is one of the most tested habits in this exam.",
 body:[
  "A **hallucination** is content that looks real but isn't: an invented statistic, a citation to a paper that doesn't exist, a made-up quote, a wrong date stated with confidence. It happens because Claude generates plausible text, not because it looks facts up, unless you give it sources or tools.",
  "Warning signs: **very specific details** you didn't provide (exact percentages, named studies, page numbers), **citations** you haven't seen, **internal inconsistencies** (a number that changes between paragraphs), and confident claims about **recent events** or niche topics.",
  "**Verify before use**: open every cited source and confirm it says what's claimed; trace figures back to the original document; cross-check key facts in a reliable place. Using research or web search with citations makes checking easier, but you still check.",
  "Also watch for **bias**: one-sided framing, stereotypes, or missing perspectives. Ask whether the output would hold up if the other side read it.",
  "Prevention helps: supply the sources, ask Claude to quote the supporting passage, and allow \"I don't know\" or \"not in the document\"."
 ],
 ex:{t:"Verification checklist for a research summary",code:[
  "For each claim:",
  "  1. Is there a source?                 no  -> flag or remove",
  "  2. Does the source exist? (open it)   no  -> hallucinated citation",
  "  3. Does it say what's claimed?        no  -> misattribution",
  "  4. Is the figure the same as source?  no  -> correct it",
  "Across the document:",
  "  5. Same number stated the same way everywhere?",
  "  6. Any one-sided framing or missing viewpoints?",
  "",
  "Prompt that reduces risk:",
  "  \"Quote the exact sentence from the attached report that supports",
  "   each figure. If none supports it, write NOT IN SOURCE.\""
 ],note:"Verification is opening the source, not asking Claude whether it's sure."},
 cs:{s:"A Claude-drafted blog post cites \"a 2024 Stanford study\" showing 73% productivity gains. Nobody on the team has seen the study.",w:"Ask Claude whether the study is real; if it says yes, publish.",r:"Find and open the study yourself. If it can't be found or says something different, remove or correct the claim. Asking the model to confirm its own citation isn't verification."},
 c:["Hallucinations look specific and confident.","Red flags: unseen citations, exact unprovided figures, inconsistencies.","Verify by opening sources and tracing figures.","Check for bias and missing perspectives.","Prevent by supplying sources and allowing \"not found\"."],
 x:["Asking Claude \"are you sure?\" as verification.","Trusting a citation because it looks properly formatted.","Checking only the claims that seem surprising."],
 q:[
  ["E","Which is the strongest warning sign of a hallucination?",["A precise statistic with a citation you've never seen","A short answer","A bulleted list","Plain, simple wording"],"Unverified specifics are the classic sign."],
  ["E","What counts as verifying a citation?",["Opening the source and confirming it says what's claimed","Asking Claude if the source is real","Checking the citation's formatting","Googling the author's name only"],"Only the source itself confirms the claim."],
  ["M","A summary says revenue was $4.2M in paragraph 2 and $4.8M in paragraph 5. What does this show?",["An internal inconsistency to resolve against the source","Two valid estimates","Normal rounding","A formatting issue"],"Inconsistency means at least one is wrong."],
  ["M","How can a prompt reduce hallucinated figures in a report summary?",["Require the exact supporting quote for each figure and allow \"not in source\"","Ask for more figures","Tell Claude never to make mistakes","Ask for a confident tone"],"Grounding plus an honest escape hatch."],
  ["H","A policy brief reads well and is accurate but only presents arguments from one industry group. What's the issue?",["Bias through missing perspectives, which needs addressing before use","None, since it's accurate","A hallucination","A formatting problem"],"Accuracy and balance are separate checks."]]},
{id:"2.3",t:"Review Depth and Escalation",
 why:"Questions often ask how much checking an output needs, and when it must go to someone else.",
 body:[
  "Review effort should match the **consequences of an error**. Ask: who sees it, what decisions rely on it, and can a mistake be undone?",
  "**Light review**: internal drafts, brainstorms, personal notes; skim for obvious problems. **Standard review**: team documents and routine communications; check facts and completeness. **Deep review**: anything external, legal, financial, medical, safety-related, or hard to reverse; verify every claim and have a qualified person sign off.",
  "**Escalate** when the stakes exceed your authority or expertise: a contract clause, a regulatory filing, a statement on behalf of the company, or numbers that will drive a big decision. Escalating isn't failure; it's putting judgment where accountability sits.",
  "Over-reviewing wastes time; under-reviewing creates risk. The skill is choosing the right level, not always choosing the maximum."
 ],
 ex:{t:"Matching review depth to stakes",code:[
  "Internal meeting agenda draft          -> light: quick read",
  "Weekly team status update              -> standard: check facts and dates",
  "Customer apology after an outage       -> deep: verify facts, manager approval",
  "Contract amendment summary for signing -> deep + escalate to legal",
  "Figures for a board investment decision-> deep: trace every number to source,",
  "                                          finance sign-off"
 ],note:"Ask: who will see it, what relies on it, and can it be undone?"},
 cs:{s:"Claude drafts a response to a regulator's information request. The team lead is busy and suggests sending it after a quick skim.",w:"A quick skim is fine because Claude's drafts are usually good.",r:"This needs deep review and escalation to whoever is accountable (compliance or legal). Regulatory responses are external, high-stakes and hard to undo."},
 c:["Review depth follows the consequences of error.","Light for internal drafts; deep for external, legal, financial or irreversible work.","Escalate when stakes exceed your authority or expertise.","Over-review wastes time; under-review creates risk."],
 x:["One review level for everything.","Skipping escalation because the draft \"looks fine\".","Treating escalation as a failure."],
 q:[
  ["E","Which output needs the deepest review?",["A statement sent to customers on behalf of the company","Your own meeting notes","A brainstorm list for your team","A draft agenda"],"External, on-the-record content carries the highest stakes."],
  ["E","What mainly decides review depth?",["The consequences if the output is wrong","How long the output is","How quickly Claude responded","Which model produced it"],"Stakes drive scrutiny."],
  ["M","A Claude summary of an employment law change will guide HR policy. You're not a lawyer. Best action?",["Escalate to a qualified legal reviewer before it guides policy","Check it carefully yourself and adopt it","Ask Claude to check itself","Adopt it, since it's only a summary"],"Expertise and accountability sit with legal."],
  ["M","Your team double-checks every internal brainstorm line by line. What's the problem?",["Over-review: effort out of proportion to the stakes","Nothing; more checking is always better","Under-review","An escalation failure"],"Match effort to risk."],
  ["H","Which factor most strongly pushes a deliverable toward escalation?",["It is hard to undo and commits the company externally","It took Claude a long time to write","It contains bullet points","It was written in a Project"],"Irreversibility plus external commitment means escalate."]]},
{id:"2.4",t:"Output Adaptation and Format Selection",
 why:"The right content in the wrong form still fails. The exam asks which format fits the audience and channel.",
 body:[
  "Tailor output to its **audience** (an executive wants the decision and impact first; an engineer wants detail) and its **channel** (a chat message is short; a report has structure; a slide has few words).",
  "Choose the **format** that matches use. **Artifacts** for standalone pieces people will edit or share (a document, a small tool, a diagram). **Structured data** (a table, CSV or JSON) when the output feeds another system or spreadsheet. **Code-executed results** when numbers must be calculated and charts drawn from real data. **Skill-produced documents** when your organization has a Skill for a standard format, such as a branded report or deck.",
  "Adapting is often a follow-up: \"Turn this analysis into a 5-bullet executive summary\" or \"Make this a table with one row per vendor.\" The content stays; the shape changes.",
  "Ask what the reader will **do** with it: read once, compare options, paste into a system, present. The answer usually picks the format."
 ],
 ex:{t:"One analysis, four formats",code:[
  "For the CFO (email):      3 bullets: decision needed, cost impact, deadline",
  "For the ops team (table): vendor | price | SLA | risk | recommendation",
  "For the data system:      CSV with fixed column names, one row per vendor",
  "For the board (slides):   branded deck via the company's Skill, one chart",
  "                          produced with code execution from the source file"
 ],note:"Same findings; the reader's next action chooses the shape."},
 cs:{s:"A detailed 6-page vendor analysis goes to the COO, who replies, \"What do you want me to decide?\"",w:"Send the analysis again with the key parts highlighted.",r:"Adapt it into a short decision memo: the recommendation, the main trade-off, cost and the deadline first, with the full analysis attached. Executives need the decision up front."},
 c:["Fit format to audience and channel.","Artifacts for shareable or editable pieces; structured data for systems.","Code execution for calculated numbers and charts.","Skills for standard organizational formats.","Ask what the reader will do with it."],
 x:["Sending detail when a decision summary is needed.","Prose when the reader needs to compare options.","Hand-typed numbers where code execution should calculate them."],
 q:[
  ["E","An output will be imported into a spreadsheet. Which format fits?",["Structured data, such as a table or CSV with consistent columns","A narrative paragraph","A slide outline","A poem"],"Systems need structure."],
  ["E","What should come first for a busy executive?",["The decision or recommendation and its impact","Full methodology","Background history","A list of sources"],"Lead with what they must act on."],
  ["M","Your company has an approved Skill for branded client reports. A client report is needed. Best approach?",["Use the Skill so the report follows the standard format","Ask Claude to imitate the brand from memory","Write it in plain chat and reformat by hand","Send it as a chat message"],"Skills encode standard formats."],
  ["M","A chart of monthly sales from an uploaded file is needed. Best way to produce it?",["Code execution on the file to calculate and draw the chart","Ask Claude to estimate the values and describe a chart","Type the numbers into a prompt from memory","Ask for an ASCII sketch"],"Calculated outputs should be computed."],
  ["H","Three regional managers must compare four vendors on the same criteria. Which format serves them best?",["A comparison table with one row per vendor and shared columns","Four separate narrative paragraphs","A single recommendation without detail","A long email thread"],"Comparison needs aligned criteria."]]}
]});
