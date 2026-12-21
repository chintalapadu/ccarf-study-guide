(window.DOMS = window.DOMS || []).push({id:5,name:"Configuration and Knowledge Management",short:"Configuration",w:15,ts:[
{id:"5.1",t:"Project Configuration",
 why:"For a recurring use case, the exam asks where each requirement belongs: instructions, knowledge, a Skill, or memory.",
 body:[
  "A Project has several places to put things, and each suits a different kind of requirement.",
  "**Project instructions**: how Claude should behave for this body of work, such as role, audience, tone, standing rules and output format. Short, stable and always applied. **Knowledge sources**: the reference material Claude draws facts from, such as policies, product sheets, past reports and style guides. **Skills**: a reusable procedure for a specific task type, which can also be used outside this Project. **Scoped memory**: what Claude learns over time within the Project's work, kept separate from unrelated work.",
  "A useful test: Is it a **rule** (instructions), a **fact source** (knowledge), a **procedure** (Skill), or **learned context** (memory)?",
  "Keep instructions lean. Pasting a 40-page policy into instructions buries the important rules; put the policy in knowledge and keep instructions focused on behavior."
 ],
 ex:{t:"Configuring an RFP-response Project",code:[
  "Instructions (rules):  \"You draft RFP answers for our enterprise team.",
  "                       Formal tone. Cite the knowledge file used.",
  "                       Never commit to prices or dates; mark [CONFIRM].\"",
  "Knowledge (facts):     security whitepaper, product spec sheets,",
  "                       5 winning past RFP responses, pricing policy",
  "Skill (procedure):     \"rfp-compliance-matrix\": builds the",
  "                       requirement-by-requirement table every RFP needs",
  "Scoped memory:         learned preferences, e.g. the team always wants",
  "                       a summary table first"
 ],note:"Rule, fact, procedure or learned context: each has a home."},
 cs:{s:"A team pastes their entire 60-page brand guide into Project instructions. Claude now ignores key rules like \"never mention competitors\".",w:"Repeat the competitor rule three times in the instructions.",r:"Move the brand guide into knowledge and keep instructions short, with the critical behavior rules stated clearly. Long instructions dilute what matters."},
 c:["Instructions are behavior rules; keep them short and stable.","Knowledge is reference facts.","Skills are reusable procedures.","Scoped memory is learned context within the Project.","Ask: rule, fact, procedure or learned context?"],
 x:["Putting large documents in instructions.","Putting standing rules only in individual prompts.","Using memory for documents."],
 q:[
  ["E","Where should a 30-page product manual go in a Project?",["Knowledge","Instructions","Memory","The chat title"],"Reference facts go in knowledge."],
  ["E","\"Always answer in formal British English\" belongs in…",["Project instructions","Knowledge","A connector","Incognito mode"],"Standing behavior rules go in instructions."],
  ["M","A multi-step procedure for building a compliance table is used in several Projects. Where should it live?",["A Skill","Each Project's instructions, copied","Memory","A one-off prompt"],"Reusable procedures fit Skills."],
  ["M","Why keep Project instructions short?",["Long instructions dilute the important rules","Instructions have no effect","Short instructions use a faster model","Knowledge can't be used otherwise"],"Focus keeps rules followed."],
  ["H","A team keeps adding exceptions and examples into instructions until behavior becomes unpredictable. Best restructure?",["Keep core rules in instructions, move examples and reference material to knowledge, and package procedures as Skills","Delete all instructions","Move everything into memory","Start a new Project each week"],"Separate rules, facts and procedures."]]},
{id:"5.2",t:"Connector and Knowledge Management",
 why:"The exam tests when to connect a live source versus upload a file, and how to keep knowledge current and clean.",
 body:[
  "**Connectors** give Claude live access to sources such as Google Drive, Gmail or calendars. **Uploads** give it a fixed copy.",
  "Choose a **connector** when the data changes and you need the current version, when the source is large and you need only relevant parts, or when access should follow the user's existing permissions. Choose an **upload** when you need a fixed snapshot (the signed contract, the version that was approved) or the data isn't in a connected tool.",
  "Keep knowledge **current**: remove superseded versions, label files with dates or versions, and review periodically. Two versions of the same policy in knowledge invite contradictory answers.",
  "Keep knowledge **free of noise**: irrelevant or duplicate files make it harder for Claude to find the right information and can pull answers off-topic. Less, better-chosen material beats more.",
  "Connectors act with the user's access, so think about what Claude can reach and only connect what the work needs."
 ],
 ex:{t:"Upload or connect?",code:[
  "Team's live project tracker (changes daily)   -> connector",
  "Signed 2026 master services agreement         -> upload (fixed version)",
  "Weekly sales figures in Drive                 -> connector",
  "Board-approved strategy v3 (frozen)           -> upload",
  "",
  "Knowledge clean-up:",
  "  travel_policy_2024.pdf   superseded -> REMOVE",
  "  travel_policy_2026.pdf   current    -> KEEP (labelled with date)",
  "  random_meeting_notes.docx  irrelevant -> REMOVE"
 ],note:"Live and changing means connect; fixed and authoritative means upload."},
 cs:{s:"Claude gives an employee last year's expense limit. The Project's knowledge contains both the 2025 and 2026 policies.",w:"Tell Claude in each chat to use the newer one.",r:"Remove the superseded 2025 policy from knowledge (or clearly mark it), so only the current version can be used. Fix the source, not each conversation."},
 c:["Connectors for live, changing or large sources.","Uploads for fixed, authoritative snapshots.","Remove superseded versions and label files.","Less, relevant knowledge beats more noisy knowledge.","Connect only what the work needs."],
 x:["Keeping old and new versions side by side.","Uploading a snapshot of data that changes daily.","Connecting everything \"just in case\"."],
 q:[
  ["E","Which source fits a connector rather than an upload?",["A shared tracker updated daily","A signed contract","A final approved policy PDF","A scanned certificate"],"Changing data needs live access."],
  ["E","Why remove outdated files from knowledge?",["They can cause Claude to answer from the wrong version","They slow down typing","They are always private","Connectors require it"],"Superseded material creates contradictions."],
  ["M","Answers drift off-topic, pulling from unrelated files in a Project. Likely fix?",["Remove irrelevant and duplicate files from knowledge","Add more files","Switch to a larger model","Use incognito"],"Noise degrades retrieval."],
  ["M","Legal needs answers based on exactly the version that was signed. Upload or connect?",["Upload the signed version as a fixed snapshot","Connect to the live drafting folder","Use memory","Use research"],"Authoritative snapshots should be fixed."],
  ["H","Before connecting the whole company drive to a team Project, what should you consider?",["Connect only what the work needs, since Claude acts within the user's access","Nothing; more data is better","Whether the drive is fast","Whether files are PDFs"],"Least access needed for the job."]]},
{id:"5.3",t:"Persistent-Instruction Design",
 why:"Consistency across repeated work depends on putting the right things in persistent instructions and the rest in each prompt.",
 body:[
  "**Persistent instructions** (Project instructions, profile preferences, Skill instructions) apply every time. **Per-prompt** content applies once. Deciding which is which keeps repeated work consistent without overloading the standing rules.",
  "Put in persistent instructions what is **stable across every task**: audience, tone, standard format, rules that must always hold (\"never quote prices\"), definitions and terms.",
  "Put in each prompt what **changes per task**: the specific request, this case's details, today's inputs, one-time exceptions.",
  "Write persistent instructions so they're **clear and testable**: \"Use headings and keep summaries under 200 words\" rather than \"be concise and nice\". Avoid conflicting rules, and update them when a repeated correction shows a gap. If you make the same correction three times, it belongs in the persistent instructions."
 ],
 ex:{t:"Splitting persistent and per-prompt content",code:[
  "PERSISTENT (Project instructions)",
  "  You write customer updates for Acme Logistics.",
  "  Audience: operations managers at retail clients.",
  "  Format: subject line, 3 short paragraphs, next steps as bullets.",
  "  Always include the incident reference number.",
  "  Never estimate delivery dates; write [ETA FROM OPS].",
  "",
  "PER PROMPT",
  "  Write today's update for Client: BrightMart. Incident INC-2291.",
  "  Delay at Rotterdam port; 14 pallets affected; ops call at 3pm."
 ],note:"Stable rules once; changing details each time."},
 cs:{s:"Every week a manager corrects Claude's reports for using \"customers\" instead of \"members\". Each week the error returns.",w:"Keep correcting it in each chat.",r:"Add the terminology rule to the persistent instructions. A repeated correction is a sign the rule belongs in the standing instructions."},
 c:["Persistent instructions hold what's stable across every task.","Per-prompt content holds what changes.","Make instructions clear, testable and non-conflicting.","Repeated corrections belong in persistent instructions."],
 x:["Putting one-time details in standing instructions.","Vague persistent rules like \"be professional\".","Contradictory rules that Claude must guess between."],
 q:[
  ["E","Which belongs in persistent instructions?",["The standard report format used every week","This week's sales figures","Today's meeting time","A one-time exception"],"Stable rules persist."],
  ["E","Which belongs in the individual prompt?",["The details of today's specific case","The house tone","The audience description","Terms that must always be used"],"Changing details go per prompt."],
  ["M","What signals that an instruction should become persistent?",["You keep making the same correction","The prompt is long","The model is new","The output was good"],"Repeated corrections reveal missing rules."],
  ["M","Instructions say \"be concise\" and also \"always explain your reasoning in full\". What's the problem?",["Conflicting rules force Claude to guess","Too few rules","Nothing","They need capital letters"],"Resolve conflicts explicitly."],
  ["H","Which rewrite makes a persistent instruction testable?",["\"Summaries: max 150 words, 3 bullets, one recommendation\"","\"Make summaries good\"","\"Be brief but complete\"","\"Write like a professional\""],"A reviewer can check it."]]},
{id:"5.4",t:"Configuration Lifecycle and Degradation",
 why:"Set-ups that worked can quietly get worse. The exam asks you to find which layer caused it and fix that layer.",
 body:[
  "A configured workflow has **layers**: persistent instructions, knowledge files, Skills (and their versions), connectors and accumulated memory. When quality drops, one of them usually changed.",
  "Common causes. **Instruction drift**: edits over time added conflicting or vague rules. **Stale knowledge**: outdated files now give wrong facts. **Skill version changes**: an updated Skill changed the format or steps. **Accumulated memory**: old preferences or wrong details now steer answers. **Connector changes**: a source moved or permissions changed.",
  "Diagnose by **isolating**: when did it start, what changed then? Test the same task with one layer removed or reverted, for example a fresh chat without memory, or the previous Skill version. The layer whose removal fixes the problem is the cause.",
  "Prevent degradation with **lifecycle habits**: version and date knowledge, keep a change log for instructions and Skills, review memory periodically, and keep a few test prompts with known good answers to re-run after changes."
 ],
 ex:{t:"Diagnosing a degraded report workflow",code:[
  "Symptom: weekly report formatting broke starting Mar 3",
  "",
  "Check what changed around Mar 3:",
  "  Instructions   no edits since January           -> unlikely",
  "  Knowledge      no new files                      -> unlikely",
  "  Skill          \"weekly-report\" updated Mar 2     -> SUSPECT",
  "  Memory         nothing notable                   -> unlikely",
  "",
  "Test: run the same request with the previous Skill version -> format OK",
  "Fix:  correct the new Skill version; add a test prompt with the",
  "      expected format to re-run after future Skill updates"
 ],note:"Find what changed, isolate it, fix that layer, and add a test."},
 cs:{s:"A Project that once answered HR questions accurately now gives wrong leave allowances. Instructions haven't changed. Someone added new policy files last month without removing old ones.",w:"Rewrite the instructions to emphasize accuracy.",r:"The cause is stale or conflicting knowledge. Remove the superseded policies, label the current ones, and re-test with known questions. Rewriting instructions treats the wrong layer."},
 c:["Layers: instructions, knowledge, Skills, connectors, memory.","Find what changed when quality dropped.","Isolate by removing or reverting one layer at a time.","Prevent with versioning, change logs, memory review and test prompts."],
 x:["Rewriting instructions when the knowledge is stale.","Changing several layers at once so the cause stays unknown.","No test prompts to catch regressions."],
 q:[
  ["E","What's the first question when a configured workflow suddenly gets worse?",["What changed around the time it started?","Which model is biggest?","How long are the instructions?","Who uses it most?"],"Degradation follows change."],
  ["E","Which practice helps catch degradation after updates?",["Re-running test prompts with known good answers","Never updating anything","Deleting memory daily","Using longer prompts"],"Regression tests reveal breakage."],
  ["M","Answers became oddly informal for one user only; others are fine. Most likely layer?",["That user's accumulated memory or preferences","Project knowledge","The Skill","The connector"],"User-specific symptoms point to user-specific layers."],
  ["M","Why change one layer at a time when diagnosing?",["So you can tell which change fixed the problem","Because Claude requires it","To save tokens","It makes no difference"],"Isolation identifies the cause."],
  ["H","A new Skill version and new knowledge files were added the same day; output broke. Best approach?",["Revert one, test, then the other, to isolate the cause","Rewrite the instructions","Remove everything and start over","Switch models"],"Isolate before fixing."]]}
]});
