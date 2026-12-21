(window.DOMS = window.DOMS || []).push({id:1,name:"Task Definition and Prompting",short:"Prompting",w:15,ts:[
{id:"1.1",t:"Prompt Construction",
 why:"Most weak output traces back to a weak prompt. The exam gives you a business goal and asks which prompt, or which missing piece, gets a usable result.",
 body:[
  "A strong prompt gives Claude what a capable new colleague would need on their first day. Four parts cover most cases: **role** (who Claude should act as), **context** (the situation, audience and purpose), **task** (exactly what to produce) and **output format** (length, structure, tone, file type).",
  "The part people forget most is **context Claude doesn't have by default**. Claude doesn't know your company, your customer, last quarter's numbers, your house style or why the work matters. Put it in the prompt, or attach the source material.",
  "Add **constraints**: what to avoid, word limits, the reading level, the deadline the reader faces, facts that must be included. Constraints turn a generic answer into one that fits.",
  "Point Claude at **source material** when accuracy matters: \"Use only the attached policy; if the answer isn't there, say so.\" This anchors the output and makes it checkable."
 ],
 ex:{t:"From a vague request to a complete prompt",code:[
  "WEAK:",
  "  Write an email about the price increase.",
  "",
  "STRONG:",
  "  Role: You are our customer success lead.",
  "  Context: We're raising the Team plan from $20 to $24 per user on",
  "  March 1. Customers are small agencies; many have been with us 3+ years.",
  "  The attached FAQ has the approved reasons and the discount offer.",
  "  Task: Draft the announcement email to existing Team customers.",
  "  Format: Under 180 words, warm and direct, subject line plus body,",
  "  one clear call to action (lock in annual pricing by Feb 15).",
  "  Constraints: Use only reasons from the FAQ. No apologies, no jargon."
 ],note:"Every line answers a question Claude would otherwise have to guess."},
 cs:{s:"A manager asks Claude for \"a summary of the vendor contract\" and gets a generic page of legal terms they can't use.",w:"Ask Claude to make the summary shorter.",r:"Add the missing context: who it's for (the finance team), what they need (renewal date, termination terms, price escalators, penalties) and the format (a one-page table). Length isn't the problem; the purpose is."},
 c:["Role, context, task and output format are the four core parts.","Supply context Claude can't know: company, audience, purpose, history.","Constraints (limits, exclusions, tone) make output fit.","Anchor accuracy-critical work in attached source material."],
 x:["Fixing a purpose problem by asking for \"shorter\" or \"better\".","Assuming Claude knows your company, customers or style.","Leaving out the audience and why the work matters."],
 q:[
  ["E","Which element is most often missing from prompts that produce generic output?",["Context Claude doesn't have by default, such as audience and purpose","A request to be creative","A polite greeting","The word \"please\""],"Claude fills gaps with generic assumptions; context removes the guessing."],
  ["E","What does stating the output format in a prompt do?",["Makes the result usable without reworking its length, structure or tone","Makes Claude respond faster","Guarantees the facts are correct","Lets Claude skip the task description"],"Format shapes the deliverable; it doesn't check accuracy."],
  ["M","You need answers only from your company's travel policy. What should the prompt say?",["Use only the attached policy, and say so if the answer isn't in it","Use your general knowledge of travel policies","Be as accurate as possible","Search the web for the latest travel rules"],"Anchoring to the source and allowing \"not found\" prevents invented rules."],
  ["M","A sales lead wants a product description for hospital buyers. Which addition helps most?",["The buyers' priorities, such as compliance and integration, plus the reading level","A longer list of adjectives","A request to make it exciting","Asking for three versions at random"],"Audience priorities drive what to emphasize."],
  ["H","A team prompt produces good drafts for one manager but poor ones for others. The prompt says \"write it the usual way\". Best fix?",["Replace \"the usual way\" with the explicit structure, tone and length expected","Tell the others to add \"please be thorough\"","Switch everyone to a larger model","Ask Claude to remember the usual way"],"Implicit expectations live in one person's head; write them into the prompt."]]},
{id:"1.2",t:"Task Decomposition and Sequencing",
 why:"Big deliverables fail when asked for in one go. The exam tests whether you can break work into stages with checkpoints.",
 body:[
  "A request like \"write our market-entry strategy\" asks Claude to research, analyze, decide and write all at once, and it usually produces something broad and shallow. **Decompose** large deliverables into stages that each produce something you can check.",
  "A typical sequence: **gather and verify** inputs, **analyze**, **outline** the deliverable, **draft section by section**, then **review and refine**. Each stage feeds the next.",
  "Put **validation checkpoints** between stages. Check the research before analysis builds on it; approve the outline before Claude drafts 20 pages. Catching an error at the outline stage costs a minute; catching it in the final draft costs a rewrite.",
  "Use **follow-up prompts** to deepen one part without redoing everything, and use a **Project** when the work runs over days, so the source documents and instructions stay in one place for every stage."
 ],
 ex:{t:"A staged plan for a board briefing",code:[
  "Stage 1  Gather: \"Summarize the attached Q3 reports. List every figure",
  "         with its source page.\"            -> CHECK figures against source",
  "Stage 2  Analyze: \"Using only the verified figures, identify the three",
  "         biggest changes vs Q2 and likely causes.\" -> CHECK reasoning",
  "Stage 3  Outline: \"Propose a 6-slide outline for the board.\" -> APPROVE",
  "Stage 4  Draft: \"Write slide 1 notes...\" (one section at a time)",
  "Stage 5  Review: \"Check the draft against the outline and figures;",
  "         list anything unsupported.\""
 ],note:"Each arrow marks a checkpoint where a person confirms before the next stage builds on it."},
 cs:{s:"An analyst asks Claude for a complete 30-page competitor report in one prompt. The result has thin sections and a few numbers that can't be traced.",w:"Ask Claude to try again and be more detailed.",r:"Split the work: gather and verify competitor data first, then analyze, then outline, then draft section by section, checking at each stage. Detail and traceability come from the stages, not from a bigger single prompt."},
 c:["Break big deliverables into stages: gather, analyze, outline, draft, review.","Add a checkpoint after each stage before the next builds on it.","Approve the outline before a long draft.","Use follow-ups for parts and a Project for multi-day work."],
 x:["One giant prompt for a complex deliverable.","Drafting before the inputs are verified.","Redoing everything to fix one section."],
 q:[
  ["E","Why approve an outline before Claude drafts a long document?",["Fixing structure at the outline stage is far cheaper than rewriting a full draft","Claude can't write without an outline","Outlines are required for Projects","It makes the final document shorter"],"Catch direction errors early."],
  ["E","What is a validation checkpoint?",["A point where a person checks a stage's output before the next stage uses it","A feature that checks spelling","The final read-through only","A setting that limits Claude's length"],"Checkpoints stop errors compounding."],
  ["M","Research for a report contains one wrong market figure. When is the best time to catch it?",["Right after the research stage, before analysis builds on it","During final proofreading","After the report is sent","It doesn't matter when"],"Errors spread to every stage that uses them."],
  ["M","A multi-week proposal uses the same five source documents at every step. What helps most?",["A Project holding the documents and instructions for every stage","Pasting all documents into each new chat","One very long chat for the whole month","Asking Claude to memorize the documents"],"Projects keep shared material in one place."],
  ["H","Section 4 of a long draft is weak; the rest is good. Best next step?",["A follow-up prompt focused on section 4 with the missing context","Regenerate the entire document","Start a new chat and ask for the whole document again","Accept it because most of the draft is good"],"Targeted follow-ups fix parts without losing good work."]]},
{id:"1.3",t:"Prompt Diagnosis and Iteration",
 why:"The exam gives you a weak output and asks why it happened and what to do next: iterate, restart, or change approach.",
 body:[
  "When output disappoints, **diagnose before you re-prompt**. Most failures come from one of four causes: **missing context** (Claude didn't know something), **ambiguous instructions** (it could be read two ways), **absent constraints** (nothing ruled out what you didn't want), or a **wrong strategy** (the task needs a different approach or tool).",
  "Match the fix to the cause. Missing context: add it. Ambiguity: reword precisely or give an example. Missing constraints: state them. Wrong strategy: change approach, such as splitting the task, attaching the source, using research, or using code execution for calculations.",
  "Decide whether to **iterate or restart**. Iterate in the same chat when the direction is right and you're refining. **Restart** in a fresh chat when the conversation has drifted, holds wrong assumptions, or has become very long, and bring a clean, improved prompt.",
  "Rewording the same vague request again rarely helps. If two attempts fail the same way, the cause is probably context or strategy, not wording."
 ],
 ex:{t:"Diagnosing three weak outputs",code:[
  "Output: generic marketing tone for a technical audience",
  "  Cause: missing context (audience)   Fix: describe the readers and their expertise",
  "",
  "Output: summary 3x longer than wanted",
  "  Cause: absent constraint            Fix: \"Maximum 150 words, 5 bullets\"",
  "",
  "Output: arithmetic errors in a 400-row budget",
  "  Cause: wrong strategy               Fix: upload the file and use code",
  "                                        execution to calculate",
  "",
  "Output: still wrong after 6 turns of corrections, off on a tangent",
  "  Decision: restart in a new chat with a rewritten prompt"
 ],note:"Name the cause first; the fix follows from it."},
 cs:{s:"After eight rounds of corrections, Claude keeps referring to a product feature that was cut early in the conversation.",w:"Keep correcting it in the same chat.",r:"Restart in a fresh chat with a clean prompt that states the current feature list. The old conversation carries the outdated assumption; a fresh start removes it."},
 c:["Four causes: missing context, ambiguity, absent constraints, wrong strategy.","Match the fix to the cause.","Iterate when the direction is right; restart when the chat has drifted or holds wrong assumptions.","Repeated identical failures point to context or strategy, not wording."],
 x:["Re-prompting with the same words, louder.","Staying in a derailed conversation too long.","Using prompting to fix what needs a different tool (such as calculations)."],
 q:[
  ["E","Claude wrote in British spelling, but you need American. What kind of cause is this?",["An absent constraint","A wrong strategy","A hallucination","A model limitation"],"State the requirement and it will follow it."],
  ["E","When is restarting in a new chat better than continuing?",["When the conversation has drifted or carries wrong assumptions","Whenever the first answer isn't perfect","Only when the chat is a day old","Never; continuing is always better"],"Fresh context clears baked-in errors."],
  ["M","Totals in Claude's analysis of a large spreadsheet are slightly wrong. What's the best change?",["Use code execution on the uploaded file so calculations are run, not estimated","Ask Claude to double-check its math","Paste the numbers in smaller chunks","Ask for the answer with more confidence"],"Calculation-heavy work needs a calculating tool."],
  ["M","A request to \"make it more professional\" gets a different result each time. Likely cause?",["Ambiguous instruction; define professional with specifics or an example","Claude doesn't understand professionalism","The model is too small","Missing source material"],"Vague words get varied interpretations."],
  ["H","Two very different rewrites of a prompt both produce the same wrong assumption about the client. What does that suggest?",["The prompt lacks the client context; wording isn't the problem","The model is unreliable for this task","You should use a stronger adjective","You should ask Claude to try harder"],"Consistent errors across rewordings point to missing information."]]}
]});
