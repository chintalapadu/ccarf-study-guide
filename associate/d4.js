(window.DOMS = window.DOMS || []).push({id:4,name:"Workflow Design and Integration",short:"Workflows",w:18,ts:[
{id:"4.1",t:"End-to-End Deliverable Workflows",
 why:"Expect scenarios that run a research, analysis or planning deliverable from requirements to a finished, actionable output.",
 body:[
  "An end-to-end workflow takes a deliverable from **requirements** to **action**. A typical path: clarify requirements, gather **cited research**, run **code-executed analysis** on real data, synthesize findings, and produce an **actionable plan** with owners and next steps.",
  "**Start with requirements**: who it's for, what decision it supports, scope, deadline, and what \"done\" looks like. Claude can help draft or question requirements, but a person confirms them.",
  "**Research with citations** so every factual claim is traceable. **Analysis with code execution** so numbers are calculated from the actual data, not estimated. Keep the sources and data files with the work, for example in a Project.",
  "Finish with something someone can **act on**: a recommendation, options with trade-offs, a plan with steps, owners and dates. A pile of findings isn't a deliverable.",
  "Build in **checkpoints**: verify research before analysis, sense-check analysis before the plan."
 ],
 ex:{t:"Market-entry brief, end to end",code:[
  "1 Requirements  Audience: leadership. Decision: enter Brazil in 2027?",
  "                Done = recommendation + risks + 90-day plan. Due: Friday",
  "2 Research      Research mode: market size, regulation, competitors",
  "                -> every claim cited                      [verify sources]",
  "3 Analysis      Upload sales data; code execution: projected revenue,",
  "                break-even, sensitivity table            [sense-check numbers]",
  "4 Synthesis     Findings -> 3 options with trade-offs",
  "5 Action plan   Recommendation, risks, owners, 90-day milestones",
  "6 Format        2-page memo + appendix with sources and calculations"
 ],note:"Each stage leaves evidence behind: sources, calculations, decisions."},
 cs:{s:"A team asks Claude to \"research the European EV charging market\". It returns a long, well-cited overview, and leadership asks what they're supposed to do with it.",w:"Ask Claude to add more research.",r:"Start from requirements: what decision is this for? Then structure the output around that decision, ending in options, a recommendation and next steps. Research is an input, not the deliverable."},
 c:["Requirements, cited research, code-executed analysis, synthesis, action plan.","Define the decision and \"done\" first.","Cite facts; calculate numbers.","End with something actionable: options, owners, dates.","Check between stages."],
 x:["Delivering research without a recommendation.","Estimating numbers that should be calculated.","Skipping requirements and discovering the real question at the end."],
 q:[
  ["E","What should an end-to-end workflow start with?",["Clear requirements: audience, decision, scope and what done looks like","Research","Formatting","Choosing a font"],"Requirements aim everything else."],
  ["E","Why use code execution in the analysis stage?",["So numbers are calculated from the actual data","To make the report longer","To avoid citing sources","Because research can't read files"],"Calculation beats estimation."],
  ["M","What makes a deliverable actionable?",["A recommendation or options with trade-offs, plus next steps, owners and dates","More background","Longer citations","A summary of the methodology"],"Action needs decisions and owners."],
  ["M","Where's the best checkpoint before analysis begins?",["Verifying the research sources and figures","Proofreading the final memo","Choosing the chart colors","Picking the file name"],"Analysis inherits research errors."],
  ["H","Requirements were never confirmed and the final plan answers the wrong question. What would have prevented it?",["Having a person confirm requirements at the start","More research","A larger model","More formatting"],"The question must be right before the answer can be."]]},
{id:"4.2",t:"Delegation and Workflow Redesign",
 why:"A frequent question type: who should own a step: Claude, a person, or a person reviewing Claude?",
 body:[
  "When redesigning a workflow, assign each step to one of three owners: **Claude** (does it alone), a **person** (does it alone), or a **person reviewing Claude** (Claude drafts, a person checks and approves).",
  "Decide with four factors. **Reversibility**: can a mistake be undone easily? **Stakes**: what happens if it's wrong? **Judgment**: does it need context, values or relationships Claude doesn't have? **Accountability**: who must answer for it?",
  "Good fits for Claude alone: low-stakes, reversible, well-defined steps (first-pass sorting, formatting, summarizing for your own use). Person reviewing Claude: drafts that go to others, analysis informing decisions. Person only: final decisions with legal, financial, ethical or relationship weight, such as hiring, firing, pricing commitments or clinical decisions.",
  "Watch for **over-delegation**: handing Claude steps where errors are costly, unreviewed or where accountability can't transfer. Also watch for under-delegation: people doing repetitive, low-risk work Claude could do well."
 ],
 ex:{t:"Redesigning a hiring workflow",code:[
  "Step                                   Owner",
  "Draft job description from notes       Person reviewing Claude",
  "Summarize 200 CVs against criteria     Person reviewing Claude (spot-check)",
  "Schedule interviews                    Claude (with calendar connector)",
  "Draft interview questions              Person reviewing Claude",
  "Decide who to hire                     Person only",
  "Send rejection emails                  Person reviewing Claude (final approval)",
  "",
  "Over-delegation red flag: \"Claude auto-rejects candidates below",
  "a score.\" High stakes, hard to reverse, needs accountability."
 ],note:"Reversibility, stakes, judgment and accountability set the owner."},
 cs:{s:"To save time, a team lets Claude send refund approvals directly to customers without anyone checking.",w:"Fine, as long as the prompt is good.",r:"Over-delegation: refunds commit money to customers and are hard to reverse. Make it a person-reviewing-Claude step: Claude drafts, a person approves."},
 c:["Three owners: Claude, person, person reviewing Claude.","Decide by reversibility, stakes, judgment and accountability.","Final consequential decisions stay with people.","Spot over-delegation and under-delegation."],
 x:["Letting Claude make irreversible external commitments unreviewed.","Keeping people on repetitive, low-risk tasks.","Assuming accountability transfers to the AI."],
 q:[
  ["E","Which step suits Claude alone?",["Formatting your own meeting notes","Deciding a layoff list","Approving a contract","Committing to a customer discount"],"Low stakes, reversible, well defined."],
  ["E","What does \"person reviewing Claude\" mean?",["Claude drafts and a person checks and approves before use","A person watches Claude type","Claude reviews a person's work","No one reviews"],"Draft by Claude, decision by a person."],
  ["M","Which factor most clearly keeps a step with a person?",["It needs accountability for a consequential decision","It is repetitive","It involves text","It takes a long time"],"Accountability can't be delegated to a tool."],
  ["M","Analysts manually reformat 50 identical reports weekly. What's the redesign opportunity?",["Delegate formatting to Claude, perhaps via a Skill, with spot checks","Keep it manual for safety","Have Claude decide report conclusions","Stop producing the reports"],"Under-delegation wastes people's time."],
  ["H","Claude scores supplier bids, and the lowest-scoring are auto-eliminated without review. What's the problem?",["Over-delegation of a consequential, hard-to-reverse decision","Under-delegation","Nothing, if scoring is consistent","The scoring should be done in chat"],"Elimination decisions need human judgment and accountability."]]},
{id:"4.3",t:"Repeatable Workflow Design",
 why:"Turning a recurring manual task into a reliable workflow someone else can run is a core skill for this exam.",
 body:[
  "A one-off success isn't a workflow. A **repeatable workflow** produces consistent results every time, whoever runs it, and can be handed over.",
  "Build it from the right pieces. A **Project** with standing instructions and reference knowledge. A **Skill** that encodes the exact procedure and format. **Connectors** that pull the inputs automatically (the latest sales sheet, the week's tickets). **Code-executed steps** for calculations that must be exact every time.",
  "Make it **ownable**: write down the inputs, steps, checks and expected output, so a colleague can run and maintain it. Name an owner responsible for keeping instructions and knowledge current.",
  "Include **quality checks** in the workflow itself, such as a checklist the output must pass or a human review step for anything external."
 ],
 ex:{t:"Weekly customer-feedback report as a repeatable workflow",code:[
  "Project: \"Weekly Feedback Report\"",
  "  Instructions: audience = product leads; format = 1-page summary +",
  "                table of top 5 themes; flag any safety or legal mention",
  "  Knowledge:    product area list, theme definitions (v2)",
  "Inputs:         support-ticket export via connector (last 7 days)",
  "Steps:          1 code execution: count themes, week-over-week change",
  "                2 Skill \"feedback-summary\": standard layout",
  "                3 checklist: totals match export; quotes are verbatim",
  "Owner:          Priya (updates theme definitions monthly)",
  "Review:         product ops lead approves before sending"
 ],note:"Anyone can run it; one person owns keeping it current."},
 cs:{s:"Only Maria knows the exact prompts and steps to produce the monthly KPI pack. She goes on leave and the pack comes out inconsistent.",w:"Ask Maria to send her prompts by email.",r:"Turn it into a documented, ownable workflow: a Project with instructions and knowledge, a Skill for the format, connectors for inputs, code-executed calculations and a quality checklist, with a named owner and backup."},
 c:["Repeatable means consistent and transferable.","Projects plus Skills plus connectors plus code-executed steps.","Document inputs, steps, checks and output.","Name an owner to keep it current.","Build quality checks into the workflow."],
 x:["Workflows that live in one person's head.","Manual copy-paste of inputs every time.","No owner for keeping knowledge and instructions current."],
 q:[
  ["E","What makes a workflow repeatable?",["It produces consistent results and can be run by someone else","It was successful once","It uses the biggest model","It's done in a single long chat"],"Consistency and transferability."],
  ["E","Which piece encodes the exact procedure and format?",["A Skill","Memory","An incognito chat","Research"],"Skills package procedures."],
  ["M","Inputs come from a shared drive that updates weekly. How should the workflow get them?",["A connector to the drive","Retyping the data each week","Asking Claude to remember last week's","Emailing files to yourself"],"Connectors remove manual copying."],
  ["M","Why name an owner for a repeatable workflow?",["Someone must keep instructions and knowledge current as things change","Claude requires an owner field","To restrict who can use it","For billing"],"Unowned workflows decay."],
  ["H","A workflow's totals sometimes don't match the source export. What should be built in?",["Code-executed calculations plus a check that totals match the export","A note asking Claude to be careful","A larger model","Manual retyping of totals"],"Exact work needs computed steps and automated checks."]]},
{id:"4.4",t:"Capability Communication",
 why:"Associates often explain Claude to colleagues and stakeholders. The exam tests accurate expectations, neither hype nor dismissal.",
 body:[
  "Stakeholders make decisions based on what you tell them Claude can do. **Overstating** (\"it'll handle all customer emails\", \"it never makes mistakes\") leads to over-delegation and failures. **Understating** (\"it's just a chatbot\", \"it can't do real work\") leaves value on the table.",
  "Be specific and conditional: what it does **reliably**, what it does **with review**, and what it **shouldn't do**. For example: \"It drafts first responses well; a person should review anything about refunds; it shouldn't make policy exceptions.\"",
  "Explain **why**: Claude can produce confident but wrong content, needs good context, doesn't know your internal data unless connected, and doesn't take accountability. That's why review steps exist.",
  "Back claims with **evidence** from a pilot: \"In 4 weeks, 85% of drafts were used with light edits; 3 had factual errors caught in review.\" Evidence beats enthusiasm."
 ],
 ex:{t:"Briefing a department head",code:[
  "Reliable:       summarizing long documents, first drafts, reformatting,",
  "                categorizing feedback",
  "With review:    customer-facing drafts, analysis behind decisions,",
  "                anything with figures or legal wording",
  "Not suitable:   final approval of refunds, hiring decisions, legal advice",
  "",
  "Evidence (6-week pilot): 78% of drafts used with minor edits;",
  "time per report down from 3h to 1h; 4 factual errors caught in review.",
  "Why review stays: outputs can be fluent but wrong."
 ],note:"Specific, conditional and evidence-based."},
 cs:{s:"An executive, impressed by a demo, plans to replace the contracts team's review step with Claude.",w:"Agree; the demo went well.",r:"Explain accurately: Claude can speed up first-pass review and flag clauses, but outputs can be confidently wrong and legal accountability stays with people. Propose Claude-assisted review with lawyer sign-off, backed by pilot data."},
 c:["Avoid both overstating and understating.","Describe what's reliable, what needs review, and what's unsuitable.","Explain the reasons: hallucination, context needs, accountability.","Use pilot evidence."],
 x:["\"It never makes mistakes.\"","\"It's just a chatbot.\"","Promising results without a pilot."],
 q:[
  ["E","Which statement communicates Claude's capability accurately?",["It drafts reliably, but customer-facing content needs review","It never makes mistakes","It's only useful for jokes","It can replace all approvals"],"Specific and conditional."],
  ["E","What's the risk of overstating capabilities?",["Over-delegation and failures in high-stakes work","Too much review","Lower usage costs","Nothing"],"Inflated expectations remove safeguards."],
  ["M","What's the most persuasive way to set expectations with leadership?",["Results from a small pilot, including errors caught","A vendor's marketing claims","A single impressive demo","General enthusiasm"],"Evidence from your own context."],
  ["M","A colleague says Claude \"can't do real work\". Best response?",["Show specific tasks it does well, with examples and the review steps used","Agree to avoid conflict","Claim it can do everything","Ignore the comment"],"Correct understatement with specifics."],
  ["H","Why explain to stakeholders why review steps exist?",["So they don't remove safeguards when early results look good","Because review is legally required everywhere","To slow adoption","To justify a bigger model"],"Understanding the reason protects the control."]]}
]});
