(window.DOMS = window.DOMS || []).push({id:6,name:"Responsible Use, Data Protection, and Governance",short:"Responsible use",w:17,ts:[
{id:"6.1",t:"Use-Case Appropriateness",
 why:"You'll be asked to classify use cases as appropriate, appropriate with safeguards, or inappropriate.",
 body:[
  "Before using Claude for something, classify the use case. **Appropriate**: low risk, Claude's strengths, normal review (drafting internal notes, summarizing public reports). **Appropriate with safeguards**: useful but risky without controls (customer-facing drafts with review, analysis of personal data with redaction, decisions with human sign-off). **Inappropriate**: shouldn't be done with Claude at all, or not in this way.",
  "Consider **delegation limits**: is Claude being asked to make a decision that needs human judgment and accountability (hiring, firing, credit, medical, legal outcomes)? Consider **third-party Skills and connectors**: who built them, what data they access, whether they're approved by your organization.",
  "Check against **Anthropic's Usage Policy** and your **organization's policies**. Some uses are prohibited regardless of safeguards, for example creating deceptive content that impersonates real people, or attempting surveillance of individuals.",
  "Safeguards are concrete: human review, redaction, restricted access, logging, approved tools only, clear disclosure."
 ],
 ex:{t:"Classifying use cases",code:[
  "Summarize public competitor press releases       -> appropriate",
  "Draft replies to customer complaints             -> with safeguards:",
  "                                                    human review before sending",
  "Analyze employee survey comments                 -> with safeguards: anonymize,",
  "                                                    aggregate, restrict access",
  "Automatically decide which employees to lay off  -> inappropriate (delegation",
  "                                                    limit: needs human judgment)",
  "Install an unvetted third-party connector to the -> inappropriate until reviewed",
  "  HR database                                       and approved"
 ],note:"Name the safeguard; a vague \"be careful\" isn't one."},
 cs:{s:"A manager wants Claude to rank job applicants and automatically reject the bottom half.",w:"Appropriate if the ranking criteria are fair.",r:"Inappropriate as designed: rejecting candidates is a consequential decision needing human judgment and accountability. With safeguards, Claude could summarize applications against criteria for a recruiter who decides."},
 c:["Three classes: appropriate, appropriate with safeguards, inappropriate.","Watch delegation limits on consequential decisions.","Vet third-party Skills and connectors.","Check Anthropic's Usage Policy and company policy.","Safeguards must be concrete."],
 x:["Assuming safeguards can make any use acceptable.","Installing unvetted third-party tools.","Letting Claude make final consequential decisions."],
 q:[
  ["E","Summarizing publicly available industry reports for internal reading is…",["Appropriate","Inappropriate","Appropriate only with legal sign-off","Prohibited by policy"],"Low risk, normal review."],
  ["E","Which is a concrete safeguard?",["Human review before customer-facing drafts are sent","Asking Claude to be careful","Using a longer prompt","Using a bigger model"],"Safeguards are specific controls."],
  ["M","A free third-party Skill offers to read your CRM. What should happen first?",["Check it's reviewed and approved under your organization's policy","Install it to test","Ask Claude if it's safe","Use it only on weekends"],"Vet third-party tools before granting data access."],
  ["M","Claude drafting performance review comments for a manager to edit and own is…",["Appropriate with safeguards (manager review and ownership, data handling)","Inappropriate in all cases","Appropriate with no review","Prohibited"],"Useful with controls."],
  ["H","Why can't safeguards rescue every use case?",["Some uses are prohibited by policy, or require human decisions that can't be delegated","Safeguards are always too expensive","Claude ignores safeguards","Safeguards only apply to code"],"Some lines can't be crossed with controls."]]},
{id:"6.2",t:"Data Protection in Practice",
 why:"Expect scenarios about what can be uploaded, how to reduce exposure, and how to use memory and incognito controls.",
 body:[
  "Start with **classification**: public, internal, confidential, restricted (or your organization's equivalent). The class decides what may go into which tool and plan.",
  "Reduce exposure before sharing. **Redaction**: remove identifiers or sensitive fields that aren't needed (names, account numbers, health details). **Anonymization**: replace identities with codes so the analysis still works. **Minimization**: share only the columns or pages needed for the task.",
  "Judge **uploads for code-executed analysis**: a spreadsheet of customer records may hold far more personal data than the analysis needs. Strip or aggregate first; analyze counts, not people, when you can.",
  "Use **memory and incognito controls**: don't let sensitive details persist in memory; use incognito for sensitive one-off work, and delete memories that shouldn't be kept.",
  "Use only **approved tools and plans** for confidential data, following your organization's rules."
 ],
 ex:{t:"Preparing a customer file for analysis",code:[
  "Original columns: name, email, phone, address, DOB, plan, monthly_spend,",
  "                  churn_date, support_notes",
  "",
  "Task: churn rate by plan and spend band",
  "",
  "Keep:   plan, monthly_spend, churn_date",
  "Drop:   name, email, phone, address (not needed)",
  "Change: DOB -> age_band; support_notes -> removed (free text may hold",
  "        sensitive personal details)",
  "Add:    customer_code (C0001...) in case rows must be referenced"
 ],note:"Minimize, anonymize, then analyze."},
 cs:{s:"An analyst wants to upload the full customer database, including emails and health-related notes, to analyze churn by plan.",w:"Upload it; the analysis is internal.",r:"Minimize first: keep only the fields the churn analysis needs, remove identifiers and free-text notes, and use an approved tool for the remaining internal data. \"Internal\" doesn't mean every field is needed."},
 c:["Classify data first; the class decides the tool.","Redact, anonymize and minimize before sharing.","Strip uploads down to what the analysis needs.","Keep sensitive details out of memory; use incognito.","Use only approved tools and plans for confidential data."],
 x:["Uploading whole datasets when a few columns are needed.","Free-text fields carrying hidden personal data.","Leaving sensitive details in memory."],
 q:[
  ["E","What does data minimization mean?",["Sharing only the data the task actually needs","Compressing files","Using smaller fonts","Deleting all data"],"Less data, less exposure."],
  ["E","Replacing customer names with codes like C0001 is…",["Anonymization (pseudonymization)","Encryption","Summarization","Classification"],"Identity replaced, analysis still works."],
  ["M","Why remove free-text notes before uploading customer data for analysis?",["They often contain sensitive personal details not needed for the analysis","They are too long to read","Code execution can't read text","They slow down the model"],"Free text hides sensitive data."],
  ["M","You're about to discuss a confidential personal matter once. Which control fits?",["An incognito chat","A shared Project","A connector","Adding it to memory"],"Keep one-off sensitive work out of memory."],
  ["H","A dataset is classified \"restricted\". What decides whether it can go into Claude?",["Your organization's data rules for that class and approved tools","Whether the analysis is urgent","Whether you anonymize one column","Whether Claude says it's fine"],"Classification policy governs."]]},
{id:"6.3",t:"Policy, Ethics, and Diligence",
 why:"The final skill: compare real usage with policy, spot ethical risk and diligence lapses, and tell a policy gap from a training gap.",
 body:[
  "**Compare usage to policy**: what does your organization's AI policy (and Anthropic's Usage Policy) allow, require and prohibit? Then look at what people actually do. Differences are findings.",
  "**Ethical risks** include: unfair or biased outcomes for groups of people, deceptive content (passing off AI-generated material where honesty is expected, impersonation), privacy harms, and over-reliance on outputs nobody checked.",
  "**Diligence** is doing the checking the stakes require: verifying facts, reviewing before sending, disclosing AI use where expected, keeping records. A diligence lapse is skipping these, for example sending unverified figures to a client.",
  "Diagnose the root cause. A **policy gap**: the policy doesn't cover the situation, so people can't know the rule; fix the policy. A **training gap**: the policy is clear but people don't know or apply it; fix awareness and training. Getting this wrong means fixing the wrong thing."
 ],
 ex:{t:"Policy gap vs training gap",code:[
  "Finding: staff paste client contracts into personal AI accounts.",
  "  Policy says: \"Use only approved enterprise tools for client data.\"",
  "  Staff say:   \"We didn't know.\"",
  "  Root cause:  TRAINING GAP -> awareness, onboarding, reminders",
  "",
  "Finding: teams unsure if AI-drafted marketing copy must be disclosed.",
  "  Policy says: nothing about disclosure",
  "  Root cause:  POLICY GAP -> define the rule, then communicate it",
  "",
  "Diligence lapse: AI-generated statistics sent to a client unverified"
 ],note:"Ask: does the rule exist, and do people know it?"},
 cs:{s:"An audit finds several teams using Claude to draft public statements without review. The AI policy clearly requires review for external content.",w:"Rewrite the policy to make it stricter.",r:"This is a training gap (and a diligence lapse), not a policy gap: the rule exists but isn't followed. Fix awareness and enforcement, such as training, review checkpoints and reminders, rather than rewriting a clear policy."},
 c:["Compare actual use with your policy and Anthropic's Usage Policy.","Ethical risks: bias, deception, privacy harm, over-reliance.","Diligence: verify, review, disclose, record, in proportion to stakes.","Policy gap means no rule exists; training gap means the rule isn't known or applied."],
 x:["Rewriting a clear policy when people simply weren't trained.","Training people on a rule that doesn't exist yet.","Treating accuracy as the only ethical issue."],
 q:[
  ["E","What's a diligence lapse?",["Skipping the checks the stakes require, such as sending unverified figures","Using Claude at all","Writing a long prompt","Asking a colleague for help"],"Diligence is proportionate checking."],
  ["E","The policy says nothing about a common situation. What kind of gap is this?",["A policy gap","A training gap","A model gap","A connector gap"],"No rule exists."],
  ["M","People break a clearly written rule because they never heard of it. Best fix?",["Training and awareness","Rewriting the rule","Banning Claude","Ignoring it"],"The rule exists; knowledge doesn't."],
  ["M","An AI-drafted article is published under a reporter's byline where readers expect human reporting, with no disclosure. Main ethical risk?",["Deception about how the content was produced","Bias","Data minimization","Hallucinated formatting"],"Honesty where it's expected."],
  ["H","A screening summary consistently rates candidates from one university lower without stated reason. What should happen?",["Treat it as a potential bias risk: investigate, adjust criteria and keep human decision-making","Accept it as data-driven","Hide the university field only in the report","Switch to a faster model"],"Unexplained group differences need investigation."]]}
]});
