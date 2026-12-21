(window.DOMS = window.DOMS || []).push({id:4,name:"Eval, Testing, and Debugging",short:"Evals & debugging",w:10,ts:[
{id:"4.1",t:"Evaluation Design",
 why:"This domain's weight roughly quadrupled on Dec 7. Expect questions on golden sets, LLM judges, regression tests and behavioral checks.",
 body:[
  "An **eval** measures whether your Claude feature does what it should, repeatably. Without evals, prompt and model changes are guesses.",
  "**Golden set**: a fixed collection of representative inputs with known good outputs or grading criteria, including edge cases and past failures. Keep it versioned, and add every new production bug as a case.",
  "**Grading methods**: exact match or code checks (valid JSON, required fields, a correct label) when possible; **LLM-as-judge** for qualities code can't check (helpfulness, tone, faithfulness to a source). A judge must be **calibrated**: compare its scores with human ratings on a sample, give it a clear rubric with examples, and re-check agreement periodically.",
  "**Regression tests** run the golden set on every prompt, model or code change and block release if scores drop. **Behavioral checks** test specific must-haves: refuses out-of-scope requests, never reveals the system prompt, says \"not found\" when the answer isn't in the source.",
  "Report results **by segment** (task type, language, difficulty), not just one overall score."
 ],
 ex:{t:"A minimal eval harness (illustrative)",code:[
  "golden = load_jsonl(\"evals/support_v7.jsonl\")   # input, expected, tags",
  "",
  "results = []",
  "for case in golden:",
  "    out = run_feature(case[\"input\"])",
  "    checks = {",
  "        \"valid_json\":  is_valid_json(out),",
  "        \"right_label\": parse(out)[\"category\"] == case[\"expected\"][\"category\"],",
  "        \"faithful\":    judge(out, case[\"source\"], rubric=FAITHFULNESS) >= 4,",
  "    }",
  "    results.append({**case, **checks})",
  "",
  "report_by(results, \"tags\")          # per-segment scores",
  "assert pass_rate(results) >= BASELINE  # regression gate in CI"
 ],note:"Use code checks where possible; calibrated judges where not."},
 cs:{s:"A team uses an LLM judge to score answer quality. Scores look great, but customer complaints rose.",w:"Trust the judge; complaints are noise.",r:"Calibrate the judge: compare its scores with human ratings on a labeled sample, tighten the rubric with examples, and segment results. An uncalibrated judge can be systematically lenient."},
 c:["Golden sets: representative, versioned, including edge cases and past bugs.","Code checks first; calibrated LLM judges for subjective qualities.","Regression evals gate every change.","Behavioral checks for must-haves.","Report by segment."],
 x:["Judging a prompt change by eyeballing one output.","Uncalibrated LLM judges.","A single overall score hiding weak segments."],
 q:[
  ["E","What is a golden set?",["A fixed, versioned set of representative inputs with expected outputs or criteria","The best outputs from production","The model's training data","A list of API keys"],"The benchmark you re-run."],
  ["E","When should you prefer a code-based check over an LLM judge?",["When the property is objective, like valid JSON or a correct label","Never","Only for long outputs","When the judge is busy"],"Deterministic checks are cheaper and exact."],
  ["M","How do you calibrate an LLM judge?",["Compare its scores with human ratings on a labeled sample and refine the rubric","Ask it to be fair","Use a larger judge model only","Average three judges without checking"],"Agreement with humans is the test."],
  ["M","A prompt change is ready. What should happen before release?",["Run the regression eval and block release if scores drop","Ship and watch complaints","Test one example manually","Ask the model if it improved"],"Regression gates catch breakage."],
  ["H","A production bug: the assistant answered from general knowledge when the document lacked the answer. What should you add?",["A behavioral check case where the answer isn't in the source and the expected output is \"not found\"","A bigger model","A longer system prompt only","Nothing; it's rare"],"Every bug becomes a test."]]},
{id:"4.2",t:"Failure-Mode Diagnosis",
 why:"Given a trace or output, can you name the failure (hallucination, refusal, under-acting, context loss, format drift) and locate its cause?",
 body:[
  "**Hallucination**: confident content not supported by inputs. Causes: no grounding source, a question outside the provided context, no \"not found\" option, or pressure from required fields. Fix with grounding, citations, nullable fields and an explicit permission to say it doesn't know.",
  "**Refusal or over-refusal**: declining reasonable requests. Causes: ambiguous phrasing that looks risky, missing legitimate context, an overly restrictive system prompt. Fix by clarifying the legitimate purpose and scope.",
  "**Under-acting**: the agent stops early, asks unnecessary questions or doesn't use available tools. Causes: vague goals, unclear tool descriptions, instructions that discourage action, or loop termination bugs.",
  "**Context loss**: forgets earlier facts or instructions. Causes: history not sent, truncation, lossy summarization, critical facts buried mid-context. **Format drift**: the output gradually departs from the required format. Causes: no schema, long conversations, conflicting examples.",
  "Locate the cause by checking the **trace**: what was actually sent (prompt, history, tool results), what came back, and the stop reason."
 ],
 ex:{t:"Symptom, cause and fix",code:[
  "Cites a policy section that doesn't exist",
  "  -> hallucination; no source attached  -> attach policy, require quotes, allow NOT FOUND",
  "Declines \"how to secure our admin panel\"",
  "  -> over-refusal; context missing       -> state legitimate role and purpose",
  "Agent says \"I could look that up\" but doesn't",
  "  -> under-acting; tool description vague -> clarify when to use the tool",
  "Turn 30: forgets the customer's plan",
  "  -> context loss; summary dropped it     -> persistent case-facts block",
  "JSON gets markdown fences after turn 10",
  "  -> format drift; no schema              -> strict schema + validation"
 ],note:"Read what was sent, not just what came back."},
 cs:{s:"An agent with a `search_docs` tool keeps answering \"I don't have access to that information\" without calling the tool.",w:"It's a refusal; loosen the safety instructions.",r:"It's under-acting: the model isn't recognizing when to use the tool. Improve the tool description (what it searches and when to use it), and check the prompt doesn't discourage tool use."},
 c:["Hallucination: grounding, citations, nullable fields, permission to say \"not found\".","Over-refusal: add legitimate context and scope.","Under-acting: clear goals and tool descriptions; check loop termination.","Context loss: send history, protect key facts.","Format drift: schemas and validation."],
 x:["Mislabeling under-acting as refusal.","Fixing format drift with louder instructions instead of schemas.","Diagnosing from output alone without reading the request sent."],
 q:[
  ["E","An answer quotes a contract clause that doesn't exist. Failure mode?",["Hallucination","Refusal","Format drift","Under-acting"],"Unsupported content."],
  ["E","JSON output starts including extra prose after many turns. Failure mode?",["Format drift","Hallucination","Refusal","Context loss"],"The format degraded."],
  ["M","An agent has the right tool but keeps telling users it can't check order status. Most likely cause?",["Under-acting due to an unclear tool description or instructions","The model is refusing for safety","Rate limiting","Prompt caching"],"It doesn't see when to act."],
  ["M","Late in a chat, the assistant forgets the user's account tier stated at the start. Where do you look first?",["Whether full history (or the key fact) is actually sent on each request","The model temperature","The streaming handler","The API key"],"Context loss often starts in your code."],
  ["H","A medical-billing assistant refuses to explain billing codes, calling them medical advice. Best fix?",["Clarify in the system prompt the legitimate scope (billing explanation, not diagnosis)","Remove all safety guidance","Switch to a smaller model","Tell users to rephrase"],"Over-refusal is fixed with scope and context."]]}
]});
