(window.DOMS = window.DOMS || []).push({id:5,name:"Evaluation Engineering and Quality Assurance",short:"Eval engineering",w:12,ts:[
{id:"5.1",t:"Evaluation System Design",
 why:"At professional level, evals are infrastructure: versioned datasets, automated gates and coverage that grows with every incident.",
 body:[
  "An **evaluation system** has datasets, graders, a runner and reporting, wired into release pipelines. Every prompt, model, tool or retrieval change runs the relevant suites and is **gated** on results.",
  "**Datasets**: representative production samples (privacy-safe), edge cases, adversarial cases, and every past incident. Version datasets; track coverage by feature, segment and risk. Keep a held-out set so you don't overfit prompts to the test set.",
  "**Graders**: code checks (schema, exact fields, tool chosen, policy compliance) wherever possible; LLM judges for open-ended qualities; human review for calibration and high-stakes areas. **Agent evals** check outcomes (task completed, correct final state) and trajectories (no forbidden tools, reasonable turns).",
  "Handle **non-determinism**: run multiple trials, report pass rates with variance, and set thresholds that account for noise. Report by **segment** so a regression in one area isn't hidden by an overall average."
 ],
 ex:{t:"Eval gate in CI (illustrative)",code:[
  "suites:",
  "  - name: refunds-core      cases: 420  grader: code+judge  threshold: 0.95",
  "  - name: injection-attacks cases: 180  grader: code        threshold: 1.00",
  "  - name: incidents         cases: 63   grader: code        threshold: 1.00",
  "  - name: tone              cases: 150  grader: judge(cal.) threshold: 0.90",
  "trials_per_case: 3",
  "report: by segment (feature, language, tenant tier)",
  "gate: block merge if any suite < threshold or any segment drops > 3 pts",
  "holdout: 15% of cases never used while editing prompts"
 ],note:"Versioned suites, mixed graders, multiple trials, segment-level gates."},
 cs:{s:"A team tunes a prompt until it scores 99% on their eval set, but production quality drops after release.",w:"The eval was right; production users are unusual.",r:"They overfit to the eval set. Keep a held-out set, refresh datasets with real production samples, report by segment, and run multiple trials to separate signal from noise."},
 c:["Datasets, graders, runner, reporting, wired into release gates.","Production samples, edge and adversarial cases, all incidents; versioned with a holdout.","Code graders first; calibrated judges; human review.","Agent evals: outcomes and trajectories.","Multiple trials; segment-level reporting."],
 x:["Overfitting prompts to the eval set.","Single-trial results treated as exact.","Overall averages hiding segment regressions."],
 q:[
  ["E","What should happen when an eval suite falls below threshold on a change?",["The release is blocked","A warning is logged and release continues","The threshold is lowered","The suite is deleted"],"Evals gate releases."],
  ["E","Why keep a held-out eval set?",["To detect overfitting to the cases you tune against","To save storage","For faster runs","Because judges require it"],"Honest measurement."],
  ["M","What does a trajectory eval check for an agent?",["The path taken, such as tools used and forbidden actions avoided","Only the final text","Response latency only","Token cost only"],"How, not just what."],
  ["M","Why run multiple trials per case?",["Outputs are non-deterministic; trials estimate pass rates reliably","To increase cost","Because the API requires it","To warm the cache"],"Account for variance."],
  ["H","Overall score improved 2 points, but Spanish-language cases dropped 9. What should the gate do?",["Block, because a segment regressed beyond tolerance","Pass, since the average improved","Ignore non-English cases","Lower the Spanish threshold"],"Segments matter."]]},
{id:"5.2",t:"LLM-as-Judge Engineering",
 why:"Judges are models too: they need rubrics, calibration, bias controls and monitoring.",
 body:[
  "An **LLM judge** scores outputs against criteria where code can't, such as faithfulness, helpfulness or tone. A judge is only useful when its scores **agree with human experts**.",
  "Engineer the judge: a **specific rubric** with defined scale points and examples; **one criterion per judgment** (separate faithfulness from tone); give it the **reference material** (source docs, expected answer) when available; ask for **reasoning before the score**; use structured output for the score.",
  "**Calibrate**: label a set with human ratings, measure agreement (correlation or agreement rate), inspect disagreements, refine the rubric, and repeat. Re-calibrate when the judge model, rubric or product changes.",
  "Control **known biases**: position bias in pairwise comparisons (swap order and average), verbosity bias (longer looks better), and self-preference (judging outputs from the same model family). Pin the judge model version so scores stay comparable over time."
 ],
 ex:{t:"A calibrated faithfulness judge (illustrative)",code:[
  "Rubric (faithfulness to SOURCE):",
  "  5 every claim supported by SOURCE",
  "  3 minor unsupported detail, no wrong facts",
  "  1 any claim contradicts SOURCE or is invented",
  "Output: {\"reasoning\": \"...\", \"score\": 1|3|5}",
  "",
  "Calibration: 200 human-labeled answers",
  "  v1 agreement 71% -> judge lenient on invented numbers",
  "  v2 rubric adds \"any invented number = 1\" -> agreement 92%",
  "Pairwise evals: run A/B and B/A, average (position bias)",
  "Judge model pinned; re-calibrate on any change"
 ],note:"Rubric, reference, reasoning, calibration and bias controls."},
 cs:{s:"A pairwise judge prefers response A 70% of the time, but when the team swaps positions, it prefers whichever response is shown first.",w:"Trust the 70%; the judge is a strong model.",r:"That's position bias. Evaluate both orderings and average or require consistency, and re-check calibration against human labels."},
 c:["Specific rubric with examples; one criterion per judgment.","Provide references; reasoning before score; structured output.","Calibrate against human labels; re-calibrate on change.","Control position, verbosity and self-preference bias.","Pin the judge model."],
 x:["Vague \"rate quality 1–10\" judges.","Never comparing with human labels.","Changing the judge model mid-trend."],
 q:[
  ["E","What makes an LLM judge trustworthy?",["High agreement with human expert labels on a calibration set","Using the largest model","Long explanations","Running it often"],"Calibration."],
  ["E","Why judge one criterion at a time?",["Mixed criteria blur scores and hide what's wrong","It's cheaper","Judges can't read long text","The API limits criteria"],"Clear signals."],
  ["M","How do you control position bias in pairwise judging?",["Evaluate both orderings and average or require consistency","Always put the new answer first","Use a smaller judge","Ignore it"],"Swap and compare."],
  ["M","Judge scores shifted after the team upgraded the judge model. What should happen?",["Re-calibrate against human labels before comparing scores over time","Keep comparing as before","Lower thresholds","Switch back without checking"],"New judge, new calibration."],
  ["H","A judge rates longer answers higher regardless of correctness. Fix?",["Add rubric criteria that penalize unsupported content and test for verbosity bias in calibration","Ask for shorter answers only","Use a code check for length","Remove the judge"],"Counter verbosity bias."]]},
{id:"5.3",t:"Online Quality Measurement",
 why:"Offline evals catch known problems; online measurement catches drift and real-world failures after release.",
 body:[
  "**Online quality** is measured on live traffic: **implicit signals** (user retries, rephrasing, abandonment, escalation to a human, edits to drafts, acceptance of suggestions), **explicit feedback** (ratings, thumbs), and **automated scoring** of sampled traffic with calibrated judges or rule checks.",
  "Use **controlled experiments** to change prompts or models: A/B tests or canaries with guardrail metrics (error, refusal and escalation rates) and success metrics, run long enough for statistical confidence.",
  "Watch for **drift**: user behavior, input mix and upstream data change over time. Track quality by segment and over time, and alert on sustained drops.",
  "**Close the loop**: route low-scoring and negatively rated interactions into review, turn confirmed failures into offline eval cases, and track whether fixes move the online metrics."
 ],
 ex:{t:"Online quality for a drafting assistant",code:[
  "Implicit: draft accepted unchanged 62% | edited 30% | discarded 8%",
  "Explicit: thumbs-down 3.1% (target < 4%)",
  "Judged:   2% random sample, faithfulness judge (calibrated) avg 4.6/5",
  "",
  "A/B: prompt v32 vs v31, 14 days, 50/50",
  "  accept-unchanged +4.2 pts (p<0.01); escalations flat; refusals flat",
  "  -> ship v32",
  "",
  "Loop: thumbs-down + low judge scores -> weekly review -> new eval cases"
 ],note:"Combine implicit, explicit and judged signals; decide with experiments."},
 cs:{s:"A new prompt passed all offline evals and shipped to 100% of users. Two weeks later, escalations to humans are up 30%.",w:"Offline evals passed, so the prompt isn't the cause.",r:"Offline evals didn't cover the real input mix. Roll out via A/B or canary with escalation rate as a guardrail metric, compare against control, and add the escalated cases to the offline suite."},
 c:["Implicit signals, explicit feedback, judged samples.","A/B tests and canaries with guardrail metrics.","Monitor drift by segment over time.","Feed failures back into offline evals."],
 x:["Shipping to 100% without an online comparison.","Relying only on explicit ratings, which few users give.","Never turning production failures into eval cases."],
 q:[
  ["E","Which is an implicit quality signal?",["Users rephrasing the same question","A five-star rating","A judge score","A unit test"],"Behavior reveals quality."],
  ["E","Why run an A/B test for a prompt change?",["To compare against a control with real traffic and measure the difference","To avoid offline evals","To lower cost","To pin the model"],"Causal measurement."],
  ["M","What is a guardrail metric in an experiment?",["A metric that must not get worse (e.g. escalations) even if the main metric improves","The main success metric","A rate limit","A security rule"],"Protect against hidden harm."],
  ["M","Why score a random sample of live traffic with a judge?",["To estimate ongoing quality without labeling everything","To replace all offline evals","To reduce latency","To fine-tune the model"],"Continuous measurement."],
  ["H","Quality slowly declines over months with no code changes. Most likely explanation?",["Drift in user inputs or upstream data; investigate by segment and update evals","The model degrades with age","Rate limits","Caching"],"The world changes."]]}
]});
