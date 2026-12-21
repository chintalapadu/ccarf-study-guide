(window.DOMS = window.DOMS || []).push({id:3,name:"Capability, Model, and Context Selection",short:"Capabilities & models",w:15,ts:[
{id:"3.1",t:"Capability Selection",
 why:"Many questions describe a task and ask which Claude capability, or which combination, fits best.",
 body:[
  "Claude offers several capabilities, and good work often combines them. **Chat**: quick, one-off questions and drafts. **Projects**: a workspace with standing instructions and knowledge files for recurring work. **Artifacts**: standalone outputs (documents, small apps, diagrams) you can view, edit and share.",
  "**Research / web search**: current information with citations, for anything that may have changed. **Code execution** (file analysis): running real calculations on uploaded data, charts and file conversions. **Skills**: packaged instructions for doing a specific kind of task the same way every time. **Connectors**: live access to your tools and data (Drive, Gmail, calendars, business apps). **Memory**: Claude remembering useful context about you across chats.",
  "Pick by asking: Is it one-off or recurring? Does it need current facts? Does it need real calculation? Does it need data that lives in another tool? Must it be done the same way each time?",
  "Prefer the **simplest combination that meets the need**. A one-off email needs chat, not a Project and three connectors."
 ],
 ex:{t:"Matching tasks to capabilities",code:[
  "One-off: rewrite this paragraph more simply       -> chat",
  "Weekly client report from the same templates       -> Project (+ Skill if standardized)",
  "What changed in our competitor's pricing this month?-> research with citations",
  "Average deal size by region from a 5,000-row CSV   -> code execution",
  "Summarize unread emails from the finance team      -> Gmail connector",
  "Interactive budget calculator to share             -> artifact",
  "Format every proposal in the house style           -> Skill"
 ],note:"Ask: recurring? current? calculated? lives elsewhere? must be consistent?"},
 cs:{s:"A marketer asks Claude in plain chat for \"this week's top industry news\" and gets stories that are months old.",w:"Ask Claude to try harder to remember recent news.",r:"Use research or web search so Claude retrieves current sources with citations. Without it, Claude can only draw on what it learned in training, which isn't current."},
 c:["Chat for one-offs; Projects for recurring work.","Research for current facts; code execution for real calculations.","Connectors for data in other tools; Skills for consistent procedures.","Artifacts for shareable, editable outputs; memory for personal context.","Choose the simplest combination that meets the need."],
 x:["Asking chat alone for current events.","Estimating numbers instead of calculating them.","Over-engineering a one-off task."],
 q:[
  ["E","Which capability fits recurring work with the same instructions and documents?",["A Project","A single chat","Incognito chat","An artifact"],"Projects hold standing instructions and knowledge."],
  ["E","You need this morning's exchange rates. Which capability?",["Research / web search","Memory","A Skill","Plain chat only"],"Current facts need retrieval."],
  ["M","You need summaries of documents stored in your team's Google Drive, kept up to date. Best fit?",["A Drive connector","Re-uploading the files weekly","Copying text into memory","Asking Claude to recall the files"],"Connectors reach live data where it lives."],
  ["M","Every sales proposal must follow the same structure and checks. Which capability makes it repeatable?",["A Skill","Memory","Research","An incognito chat"],"Skills package a procedure."],
  ["H","A one-time request to proofread a short email. Which setup is best?",["Plain chat","A new Project with knowledge files","A custom Skill","Three connectors"],"Use the simplest tool that fits."]]},
{id:"3.2",t:"Model and Effort Selection",
 why:"The exam checks you can balance quality, speed and cost, including when a smaller, faster option is the right call.",
 body:[
  "Claude comes in **model tiers**. The most capable models handle complex reasoning, nuanced writing and hard analysis, but are slower and use more of your allowance or budget. Faster, lighter models handle simple, high-volume work (classification, short summaries, quick rewrites) well and quickly.",
  "**Effort** (or extended thinking) controls how much Claude reasons before answering. More effort helps multi-step problems, tricky analysis and careful planning. Low effort is fine for straightforward tasks, and faster.",
  "Match the choice to the task: **complexity**, **stakes**, **speed needed**, and **volume**. Use the strongest model and higher effort for a complex strategy analysis; a fast model for tagging 500 feedback comments.",
  "A cheaper, faster option isn't a compromise when it meets the quality bar. Test on a few examples: if the lighter option's output passes your review, use it."
 ],
 ex:{t:"Choosing model and effort",code:[
  "Tag 2,000 support comments by topic        -> fast model, low effort",
  "Rewrite a paragraph in plain English       -> fast or mid model",
  "Draft a nuanced client negotiation strategy-> most capable model, higher effort",
  "Analyze conflicting data across 10 reports -> capable model, higher effort",
  "",
  "Decision test: run 5 real examples on the lighter option.",
  "If they pass review, it's the right choice."
 ],note:"The goal is the cheapest option that meets the quality bar, not the biggest model by default."},
 cs:{s:"A team uses the most capable model at maximum effort to sort hundreds of short feedback comments into five categories. It's slow and burns through their usage.",w:"Keep it, since the best model is always safest.",r:"Test a faster model at low effort on a sample. Simple classification at volume rarely needs top-tier reasoning; if the sample passes review, switch."},
 c:["Capable tiers for complex reasoning; fast tiers for simple, high-volume work.","More effort helps multi-step analysis; low effort suits simple tasks.","Weigh complexity, stakes, speed and volume.","Validate the cheaper option on real examples."],
 x:["Always using the biggest model.","Using a fast model for high-stakes nuanced analysis without testing.","Ignoring speed and cost entirely."],
 q:[
  ["E","Which task is the best fit for a fast, lightweight model?",["Categorizing hundreds of short comments","A complex merger risk analysis","A sensitive executive negotiation plan","Reconciling contradictory research reports"],"Simple, high-volume work suits fast models."],
  ["E","When does higher effort or extended thinking help most?",["Multi-step problems that need careful reasoning","Fixing a typo","Translating a single word","Formatting a list"],"More reasoning helps hard problems."],
  ["M","How should you decide whether a cheaper model is good enough?",["Run real examples and check them against your quality bar","Assume it isn't","Ask the cheaper model if it's good enough","Choose based on the model's name"],"Evidence from your own tasks decides."],
  ["M","A quick answer is needed in a live customer call, and the question is simple. Best choice?",["A fast model with low effort","The most capable model with maximum effort","Research mode with many sources","Delay the answer until after the call"],"Speed matters and the task is simple."],
  ["H","A board strategy memo weighs competing priorities with incomplete data. Best choice?",["A capable model with higher effort, plus human review","The fastest model to save time","Low effort since it's only a memo","Any model; it doesn't matter"],"Complex, high-stakes reasoning warrants capability and review."]]},
{id:"3.3",t:"Context and Memory Management",
 why:"Long work drifts. The exam tests when to restart, summarize, move work into a Project, or rely on memory, and how to keep memory clean.",
 body:[
  "Every chat has a limited **context**: what Claude can consider at once. Very long chats can lose earlier detail, and early mistakes can linger. Options when work grows: **continue** (still focused), **summarize** the key decisions and start fresh with the summary, **move to a Project** (when the work is ongoing and shares documents), or **restart** cleanly.",
  "**Memory** lets Claude remember useful facts about you across chats, such as your role or preferences. It saves repetition but can carry outdated or wrong details forward.",
  "Keep memory clean: **review** what's remembered, **edit** what's out of date, **delete** what's wrong or sensitive. Use **incognito chats** for one-off sensitive or unrelated work you don't want remembered or used later.",
  "Rule of thumb: Projects hold **work context** (documents, instructions for a body of work); memory holds **personal context** (about you); a summary carries **decisions** across a restart."
 ],
 ex:{t:"A restart summary",code:[
  "Summary to start a fresh chat:",
  "- Goal: Q1 hiring plan for the support team",
  "- Decided: 4 hires; 2 in EMEA; budget cap $380k",
  "- Rejected: contractor option (approved by VP on Jan 9)",
  "- Open: start dates; interview panel",
  "- Sources: headcount.xlsx (v3), budget memo dated Jan 8",
  "",
  "Memory hygiene:",
  "- Memory says \"works in marketing\". You moved to ops -> edit",
  "- Confidential salary detail was remembered -> delete",
  "- Exploring a sensitive personal matter -> use incognito"
 ],note:"Summaries carry decisions; memory carries facts about you; incognito keeps one-offs out of both."},
 cs:{s:"Claude keeps tailoring answers for a marketing role, but the user moved to operations two months ago.",w:"Correct Claude in every new chat.",r:"Review and edit memory to update the role. Stale memory causes repeated errors until it's fixed at the source."},
 c:["Continue, summarize and restart, move to a Project, or restart clean.","Memory holds personal context across chats.","Review, edit and delete memory to keep it accurate.","Use incognito for sensitive or one-off work.","Projects hold work context; summaries carry decisions."],
 x:["Letting a very long chat drift instead of restarting with a summary.","Leaving outdated or sensitive details in memory.","Using memory for documents that belong in a Project."],
 q:[
  ["E","What's an incognito chat useful for?",["Work you don't want remembered or used in later chats","Getting faster answers","Accessing connectors","Sharing a chat with your team"],"Incognito keeps one-offs out of memory."],
  ["E","Claude's memory has an outdated job title for you. What should you do?",["Edit or delete that memory","Ignore it","Start using incognito for everything","Create a new account"],"Fix memory at the source."],
  ["M","A long brainstorm chat has become unfocused but contains key decisions. Best next step?",["Summarize the decisions and continue in a fresh chat with that summary","Keep going in the same chat","Delete everything and start from nothing","Save the chat to memory"],"Carry decisions, drop the clutter."],
  ["M","An ongoing client engagement uses the same contract, brief and style guide every week. Where should they live?",["In a Project's knowledge","In Claude's memory","Pasted into each chat","Nowhere; Claude will remember"],"Projects hold shared work material."],
  ["H","Confidential salary figures were discussed and are now in memory. What's correct?",["Delete them from memory, and use incognito or approved tools for such data in future","Keep them since memory is private","Edit them to round numbers","Nothing; memory expires"],"Remove sensitive data and prevent recurrence."]]}
]});
