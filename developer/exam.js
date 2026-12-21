window.EXAM = {
 key: "ccdvf",
 lede: "A lesson for each of the 24 skills in the CCDV-F exam guide: a plain explanation, a code or config example, a worked exam scenario, the traps to avoid, and a five-question quiz from easy to hard. Your progress is saved as you go.",
 facts: [["70","questions (60 scored)"],["120","minutes"],["720","/1000 to pass"],["$125","fee"],["8","domains · 24 skills"]],
 note: "**Follows the Dec 7, 2026 guide (v1.1).** The eight domains stayed but were reweighted (Applications and Integration fell from 33.1% to 20%; evals, Claude Code, and prompt and context engineering went up), and every skill was rewritten around scenarios you analyze and fix. All 70 items are scenario-based multiple choice.",
 tipsTitle: "How to read CCDV-F questions",
 tips: [
  ["Read the trace","Many items show a log, trace or code snippet. Find the missing pattern before reading the options."],
  ["Deterministic beats prompted","When something must always or never happen, the answer is code: hooks, gates, permissions, validation."],
  ["Classify the error first","Retryable (429, 529, 5xx) vs not (400, 401, 403). Most resilience questions hinge on that split."],
  ["Cost has one main driver","Find it first (repeated prefix, verbose output, wrong tier, real-time where batch would do), then pick caching, batching or budgets."],
  ["Least privilege by default","Agents that read untrusted content get the fewest tools and permissions that do the job."],
  ["Evals before prompt edits","Prompt changes are verified with a golden set and regression evals, not by eyeballing one output."]
 ],
 plan: [
  {w:"Week 1 · Applications (20%) and agents (17%)", i:["Read lessons 2.1–2.4 and take their quizzes","Read lessons 1.1–1.3 and take their quizzes","Build a streaming Messages API call with tool use and retries","Build a small Agent SDK agent with one hook"]},
  {w:"Week 2 · Prompt and context (15%) and model selection (12%)", i:["Read lessons 6.1–6.4 and take their quizzes","Read lessons 5.1–5.3 and take their quizzes","Add prompt caching to a long system prompt and compare cost","Return strict JSON and validate it in code"]},
  {w:"Week 3 · Evals, tools, Claude Code, security", i:["Read lessons 4.1–4.2, 8.1–8.3 and take their quizzes","Read lessons 3.1–3.2, 7.1–7.3 and take their quizzes","Write a 20-case golden set and a regression eval","Build a tiny MCP server and connect it to Claude Code"]},
  {w:"Week 4 · Practice and weak spots", i:["Take three mock exams","Retake every topic quiz under 67%","Reread the exam traps for all 24 skills","Score 80%+ on two mocks in a row, then book"]}
 ],
 mockNote: "The real exam has 70 questions in 120 minutes, about 1.7 minutes each.",
 sources: "Sources: domains, weights and skills from the CCDV-F exam guide v1.1 (effective Dec 7, 2026) as summarized by preporato.com, timolabs.dev, studytech.ai and youraidept.com. Lessons are in my own words; code is illustrative, so check exact API and SDK names against current Claude docs. Practice questions are original and are not real exam items."
};
