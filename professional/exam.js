window.EXAM = {
 key: "ccdvp",
 lede: "A lesson for each of the 25 skills in the CCDV-P exam guide: a plain explanation, a code or config example, a worked exam scenario, the traps to avoid, and a five-question quiz from easy to hard. Your progress is saved as you go.",
 facts: [["70","questions (60 scored)"],["120","minutes"],["720","/1000 to pass"],["$175","fee"],["8","domains · 25 skills"]],
 note: "**Follows the exam guide v1.0 (published Nov 17, 2026), the current version.** Where Developer – Foundations asks whether you can build on Claude, this exam asks whether you can **run** Claude systems in production: reliability, observability, incidents, evals, cost and latency, runtime security, and fleets of coding agents. Developer – Foundations knowledge is assumed. I had the guide's domain and skill names but not its full skill descriptions, so each lesson teaches the standard production practice behind its skill title.",
 tipsTitle: "How to read CCDV-P questions",
 tips: [
  ["Operate, don't just build","The right answer usually adds a production control: an SLO, an alert, a trace, a canary, a rollback, a budget."],
  ["Measure before you fix","Telemetry and traces locate the problem; the fix follows the evidence."],
  ["Durability over hope","Long-running agents need checkpoints, idempotency and resumability, not bigger timeouts."],
  ["Gate releases on evals","Offline evals block bad changes; online quality metrics catch drift after release."],
  ["Defense in depth","Runtime guardrails, least privilege, scoped identity and audit logs together, never one control alone."],
  ["Humans verify fleets","Parallel coding agents need isolation, automated checks and accountable human review before merge."]
 ],
 plan: [
  {w:"Week 1 · Production integration (20%) and architecture (17%)", i:["Read lessons 2.1–2.4 and take their quizzes","Read lessons 1.1–1.4 and take their quizzes","Add retries, a circuit breaker and a fallback to a Claude service","Make a long agent task resumable from checkpoints"]},
  {w:"Week 2 · Observability (12%) and evaluation (12%)", i:["Read lessons 3.1–3.3 and take their quizzes","Read lessons 5.1–5.3 and take their quizzes","Instrument one service: traces, tokens, latency, stop reasons","Build an offline eval gate and calibrate an LLM judge"]},
  {w:"Week 3 · Security (11%), debugging (10%), fleets (10%), cost (8%)", i:["Read lessons 7.1–7.3 and 4.1–4.2, take their quizzes","Read lessons 8.1–8.4 and 6.1–6.2, take their quizzes","Run an adversarial test set against a tool-using agent","Run two coding agents in parallel worktrees with CI verification"]},
  {w:"Week 4 · Practice and weak spots", i:["Take three mock exams","Retake every topic quiz under 67%","Reread the exam traps for all 25 skills","Score 80%+ on two mocks in a row, then book"]}
 ],
 mockNote: "The real exam has 70 questions in 120 minutes, about 1.7 minutes each.",
 sources: "Sources: format, domains, weights and skill names from the CCDV-P exam guide v1.0 (Nov 2026) as summarized by preporato.com, aicertguides.com, timolabs.dev and certmadeeasy.com. Lessons are in my own words; code is illustrative, so check exact API and SDK names against current Claude docs. Practice questions are original and are not real exam items."
};
