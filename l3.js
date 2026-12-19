/* Lessons for Domain 3: Claude Code Configuration & Workflows */
window.L = window.L || {};
Object.assign(window.L, {
"3.1": {
 why: "\"Why does Claude behave differently for my teammate?\" is a classic exam question. The answer is nearly always about which memory file holds the instruction.",
 body: [
  "**CLAUDE.md** files are memory: instructions Claude Code loads automatically at the start of a session. They come in layers. **User level**: `~/.claude/CLAUDE.md`, your personal preferences across all projects; never shared. **Project level**: `CLAUDE.md` (or `.claude/CLAUDE.md`) at the repo root, committed to git, so everyone on the team gets it. **Directory level**: a `CLAUDE.md` inside a subfolder, which applies when Claude works in that part of the tree.",
  "Rule of thumb: **team standards go in the project file**; personal style goes in the user file. If a lead writes team conventions in their user file, nobody else ever sees them.",
  "Large memory files get hard to maintain. Two tools help. **`@import`**: reference another file (for example `@docs/testing-standards.md`) so standards live in one place and are pulled in where needed. **`.claude/rules/`**: separate topic files (testing, security, style) instead of one giant document.",
  "When behavior seems inconsistent, don't guess. Run **`/memory`** in Claude Code to see exactly which memory files are loaded and edit them."
 ],
 ex: {t: "A layered memory setup", code: [
  "~/.claude/CLAUDE.md            # personal: \"explain changes briefly\"",
  "repo/",
  "  CLAUDE.md                    # team: build commands, architecture, standards",
  "  .claude/rules/",
  "    testing.md                 # topic rule file",
  "    security.md",
  "  services/payments/CLAUDE.md  # directory: PCI rules for this service",
  "",
  "# repo/CLAUDE.md",
  "## Commands",
  "- Test: npm test   - Lint: npm run lint",
  "## Standards",
  "@docs/coding-standards.md",
  "@docs/api-conventions.md"
 ], note: "Shared rules live in git; personal ones stay in your home folder."},
 cs: {s: "Claude follows the team's API naming rules for the lead but not for two new hires. The repo has no CLAUDE.md; the lead's rules are in `~/.claude/CLAUDE.md`.", w: "Ask the new hires to copy the lead's file into their home directory.", r: "Move the conventions into the project-level CLAUDE.md and commit it. Copying files around drifts out of date; the project file keeps everyone in sync through git."},
 q: [
  ["E","What does the `/memory` command help you do?",["See and edit which memory files are loaded","Clear the conversation history","Increase the context window","Resume an earlier session"],"It is the diagnostic tool for memory."],
  ["M","What does `@docs/testing.md` inside CLAUDE.md do?",["Imports that file's content as part of memory","Creates a link Claude ignores","Runs the tests described in the file","Turns the file into a slash command"],"@import keeps memory modular."]
 ]
},
"3.2": {
 why: "Commands and skills package repeatable workflows; the exam checks where they live and which frontmatter does what.",
 body: [
  "**Custom slash commands** are Markdown files with a prompt. Put them in `.claude/commands/` (project, shared through git) or `~/.claude/commands/` (personal). `.claude/commands/review.md` becomes `/review`; `$ARGUMENTS` in the file is replaced with whatever you type after the command.",
  "**Skills** are folders with a `SKILL.md` (plus optional scripts and references) in `.claude/skills/<name>/` or `~/.claude/skills/<name>/`. YAML frontmatter configures them. `description`: when the skill should be used. `allowed-tools`: restricts which tools it may use (for example read-only). `argument-hint`: shows what argument to provide. `context: fork`: runs the skill in an **isolated subagent context** so its verbose work doesn't fill your main conversation; you get back the result.",
  "The key difference from CLAUDE.md: **skills load on demand**, when invoked or when relevant; **CLAUDE.md is always loaded**. Universal rules (\"use TypeScript strict\") belong in CLAUDE.md. Occasional procedures (\"run a dependency audit\") belong in skills or commands.",
  "To personalize a team skill without changing it for everyone, create your own variant under a different name in `~/.claude/skills/`."
 ],
 ex: {t: "A forked, read-only audit skill and a simple command", code: [
  "# .claude/skills/dependency-audit/SKILL.md",
  "---",
  "name: dependency-audit",
  "description: Audit dependencies for outdated or vulnerable packages. Use when asked about dependency health.",
  "context: fork",
  "allowed-tools: Read, Grep, Glob, Bash(npm outdated), Bash(npm audit)",
  "argument-hint: [package-directory]",
  "---",
  "Audit $ARGUMENTS. Report a table: package, current, latest, risk, action.",
  "",
  "# .claude/commands/review.md   ->  /review src/api",
  "Review $ARGUMENTS for bugs and security issues only. Skip style."
 ], note: "context: fork keeps the noisy audit out of your main session; allowed-tools keeps it read-only."},
 cs: {s: "Your `/explore-module` skill dumps thousands of lines of file listings and notes into the main conversation, and later answers get worse.", w: "Ask Claude to summarize more aggressively inside the skill.", r: "Add `context: fork` to the skill's frontmatter so the exploration runs in an isolated subagent context and only the result returns to the main session."},
 q: [
  ["E","Which frontmatter field limits what a skill is allowed to do?",["`allowed-tools`","`argument-hint`","`context`","`paths`"],"allowed-tools restricts tool access."],
  ["M","You want a personal tweak of the team's `deploy-check` skill. What's best?",["Create a differently named variant in `~/.claude/skills/`","Edit the team's skill in the repo directly","Put the tweak in the project CLAUDE.md","Copy the skill into `.mcp.json`"],"Personal variants avoid changing the shared skill."]
 ]
},
"3.3": {
 why: "Path rules are the answer whenever a convention applies to a kind of file scattered across the repo.",
 body: [
  "Files in `.claude/rules/` can have YAML frontmatter with a `paths` list of glob patterns. Such a rule is loaded **only when Claude works with files that match**. Without `paths`, a rule file applies everywhere, like CLAUDE.md.",
  "This solves two problems. **Context cost**: Terraform rules don't need to sit in context while Claude edits React components. **Conflicting instructions**: rules for tests, migrations and infrastructure don't crowd each other.",
  "Path rules beat directory-level CLAUDE.md files when a convention follows a **file type**, not a folder. Test files spread across 40 folders need one rule with `**/*.test.tsx`, not 40 copies of a CLAUDE.md that drift apart.",
  "Use directory CLAUDE.md when a rule truly belongs to one part of the tree (for example a payments service with special compliance needs)."
 ],
 ex: {t: "Path-scoped rule files", code: [
  "# .claude/rules/tests.md",
  "---",
  "paths:",
  "  - \"**/*.test.ts\"",
  "  - \"**/*.test.tsx\"",
  "---",
  "- Use the factories in test/factories, never hand-built fixtures.",
  "- One behavior per test; name tests \"does X when Y\".",
  "",
  "# .claude/rules/terraform.md",
  "---",
  "paths: [\"infra/**/*.tf\"]",
  "---",
  "- Every resource needs owner and cost-center tags."
 ], note: "Each rule appears only when Claude touches matching files."},
 cs: {s: "Your root CLAUDE.md is 900 lines covering frontend, backend, SQL migrations and Terraform. Claude often applies the wrong section's advice.", w: "Reorder sections so the most important come first.", r: "Move domain-specific sections into `.claude/rules/` files with `paths` globs so each loads only for matching files. Keep only universal guidance in the root CLAUDE.md."},
 q: [
  ["E","A rule file in `.claude/rules/` has no `paths` frontmatter. When does it apply?",["Always, like CLAUDE.md","Never","Only when invoked as a command","Only in plan mode"],"No paths means unconditional."],
  ["M","Migrations live only in `db/migrations/`. Which is a reasonable home for migration rules?",["Either a rule with `paths: [\"db/migrations/**\"]` or a CLAUDE.md in that folder","A personal command in `~/.claude/commands/`","The `.mcp.json` file","A skill with `context: fork`"],"When files share one folder, both work; paths rules shine when files are scattered."]
 ]
},
"3.4": {
 why: "Expect several \"which mode?\" questions. Learn the signals for each.",
 body: [
  "**Plan mode** lets Claude investigate and propose a plan **without changing files**. You review and approve before anything is edited. In the CLI you can switch into it with Shift+Tab or start with `--permission-mode plan`.",
  "Choose plan mode when the task is **big or uncertain**: many files, architecture decisions, several valid approaches, or real risk if Claude heads the wrong way. Examples: migrating a library across 45 files, splitting a service, redesigning auth.",
  "Choose **direct execution** when the task is **small and clear**: a one-file fix with a stack trace, adding a validation check, renaming a variable. Planning adds overhead with no benefit.",
  "A common combined pattern: plan mode to investigate and agree an approach, then direct execution to implement it.",
  "When discovery itself is noisy (searching dozens of files), use the **Explore subagent**. It does the reading in its own context and returns a summary, so your main session stays clean for the real work."
 ],
 ex: {t: "Matching mode to task", code: [
  "Direct execution",
  "  \"Fix the null pointer in src/user/profile.ts line 88 (stack trace attached)\"",
  "  \"Add a check that end_date is after start_date in the booking form\"",
  "",
  "Plan mode",
  "  \"Replace winston with pino across all services\"",
  "  \"Split the monolith's billing module into its own service\"",
  "",
  "Explore subagent",
  "  \"Find every place we read feature flags and summarize the patterns\""
 ], note: "Signals for plan mode: many files, multiple approaches, architectural impact, hard to undo."},
 cs: {s: "A developer asks Claude to \"move all API routes to the new framework\". Claude starts editing immediately and, 20 files in, takes an approach the team rejects.", w: "Write a longer prompt next time.", r: "Use plan mode for multi-file, multi-approach work so the team reviews and agrees the approach before any file changes."},
 q: [
  ["E","What does plan mode prevent?",["Claude changing files before you approve a plan","Claude reading files","Claude using any tools at all","Claude asking clarifying questions"],"Plan mode is read-and-propose only."],
  ["M","Investigation will touch 80 files and produce lots of output, but the final change is small. Best approach?",["Use the Explore subagent for discovery, then make the change directly","Run everything in the main session in plan mode","Skip investigation and guess the fix","Use the Batches API"],"Isolate noisy discovery; keep the main context for the change."]
 ]
},
"3.5": {
 why: "These techniques show up as \"Claude keeps getting it wrong. What do you do next?\"",
 body: [
  "**Concrete examples beat descriptions.** If \"normalize addresses\" keeps being read differently, show 2–3 input → output pairs that include the tricky cases (abbreviations, missing ZIP, apartment numbers). Examples remove ambiguity that wording can't.",
  "**Test-driven iteration.** Write tests that capture the expected behavior, including edge cases and performance limits, then ask Claude to make them pass. When something fails, share the actual failure output. Tests turn vague goals into an objective target.",
  "**The interview pattern.** In an unfamiliar area, ask Claude to **question you first**: \"Before implementing caching, ask me what you need to know.\" It will surface things like invalidation rules, consistency needs, memory limits and failure behavior, which you might otherwise discover in production.",
  "**Batch related feedback.** Issues that interact (two bugs touching the same state) should be sent together so Claude can fix them coherently. Independent issues are better sent one at a time, so each fix is focused and easy to verify."
 ],
 ex: {t: "Examples that pin down behavior", code: [
  "Normalize US addresses. Examples:",
  "",
  "IN:  \"123 main st apt 4b, springfield il\"",
  "OUT: {\"line1\": \"123 Main St\", \"line2\": \"Apt 4B\", \"city\": \"Springfield\", \"state\": \"IL\", \"zip\": null}",
  "",
  "IN:  \"PO BOX 77 Austin Texas 78701\"",
  "OUT: {\"line1\": \"PO Box 77\", \"line2\": null, \"city\": \"Austin\", \"state\": \"TX\", \"zip\": \"78701\"}",
  "",
  "IN:  \"Suite 300, 9 W 57th Street, New York, NY 10019\"",
  "OUT: {\"line1\": \"9 W 57th St\", \"line2\": \"Suite 300\", \"city\": \"New York\", \"state\": \"NY\", \"zip\": \"10019\"}"
 ], note: "Three examples cover casing, unit placement, state names vs codes, and a missing ZIP."},
 cs: {s: "Claude keeps producing a date parser that fails on edge cases you describe in prose, and each fix breaks something else.", w: "Describe the edge cases in more detail.", r: "Write a test suite covering all the cases, then iterate by sharing failing test output. Tests give an objective, repeatable target that prose can't."},
 q: [
  ["E","What is the interview pattern?",["Asking Claude to question you about requirements before it implements","Interviewing several models and picking the best","Asking Claude to rate its own confidence","Having Claude interview end users"],"It surfaces hidden considerations early."],
  ["M","Why share the actual failing test output rather than \"it still doesn't work\"?",["It gives Claude precise evidence of what's wrong","It makes the conversation shorter","Claude can't run tests otherwise","It disables the safety cap on retries"],"Specific feedback produces specific fixes."]
 ]
},
"3.6": {
 why: "The CI scenario is one of the six exam scenarios, so expect several questions on these flags and patterns.",
 body: [
  "In CI there's no human at a keyboard. Run Claude Code with **`-p` (print mode)**: it takes the prompt, does the work, prints the result and exits. Without it, the job waits for input and hangs.",
  "To post results as inline PR comments you need **machine-readable output**. `--output-format json` returns JSON; adding `--json-schema` makes the output follow your schema (file, line, severity, message), so your script can parse it reliably.",
  "CI runs still read the repo's **CLAUDE.md**, so that's where testing standards, fixtures and review criteria go. One source of truth serves both developers and the pipeline.",
  "**Review independently.** A session that just wrote code is biased toward it. Use a separate session or instance for review.",
  "**Avoid duplicate noise on re-runs.** Each push re-triggers review. Pass the previous findings in and ask for only new issues or ones still unfixed. When generating tests, provide existing test files so Claude doesn't propose tests that already exist."
 ],
 ex: {t: "A CI review step (GitHub Actions excerpt, illustrative)", code: [
  "- name: Claude review",
  "  run: |",
  "    claude -p \"Review the diff in pr.diff. Previous findings are in prior.json:",
  "      report only NEW issues or ones still unaddressed.\" \\",
  "      --output-format json \\",
  "      --json-schema \"$(cat .github/review-schema.json)\" \\",
  "      > findings.json",
  "- name: Post comments",
  "  run: node scripts/post-inline-comments.js findings.json"
 ], note: "-p for non-interactive, JSON plus schema for parsing, prior findings to avoid duplicates."},
 cs: {s: "Your pipeline asks Claude to generate code and then, in the same session, \"review your changes for bugs\". It rarely finds anything, but humans do.", w: "Tell it to review more critically.", r: "Run the review in a separate session or instance that didn't write the code. Self-review in the same context inherits the original reasoning and its blind spots."},
 q: [
  ["E","What does `--output-format json` give you in CI?",["Output your script can parse reliably","Faster execution","Interactive prompts in the CI log","Automatic PR approval"],"Structured output is for machines."],
  ["M","Where should CI-relevant testing standards live so both developers and the pipeline use them?",["The project CLAUDE.md","A secret in the CI system","Each developer's ~/.claude/CLAUDE.md","Hard-coded in the CI script prompt only"],"One shared source of truth, versioned with the code."]
 ]
}
});
