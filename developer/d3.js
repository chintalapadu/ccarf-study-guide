(window.DOMS = window.DOMS || []).push({id:3,name:"Claude Code",short:"Claude Code",w:8,ts:[
{id:"3.1",t:"Claude Code Operation",
 why:"Knowing how Claude Code runs (surfaces, sessions, memory, settings, permissions, headless mode, commands) answers most questions in this domain.",
 body:[
  "**Surfaces**: Claude Code runs in the terminal (CLI), desktop app, IDE extensions (VS Code, JetBrains), on the web and on mobile. The same project configuration (CLAUDE.md, settings) applies across them.",
  "**Sessions**: `claude --continue` resumes the most recent session; `claude --resume` picks one by name or ID; you can fork a session to explore an alternative. `/clear` starts fresh; `/compact` condenses a long conversation.",
  "**CLAUDE.md hierarchy**: user (`~/.claude/CLAUDE.md`), project (`CLAUDE.md`, shared through git), subdirectory files, plus `@imports`. Run `/memory` to see what's loaded.",
  "**Settings**: `~/.claude/settings.json` (user), `.claude/settings.json` (project, shared), `.claude/settings.local.json` (project, personal, not committed), plus enterprise managed settings that take precedence. **Permissions** use allow, ask and deny rules for tools (for example `Bash(npm test:*)`, `Read(./.env)`). **Permission modes** include default (ask), acceptEdits, plan (read-only planning) and bypassPermissions (for isolated sandboxes only).",
  "**Headless**: `claude -p \"...\"` runs non-interactively for scripts and CI, with `--output-format json` or `stream-json` for parsing."
 ],
 ex:{t:"Everyday operation",code:[
  "claude                          # interactive session in this repo",
  "claude --continue               # resume the last session",
  "claude --resume auth-refactor   # resume a named session",
  "claude --permission-mode plan   # investigate and plan, no edits",
  "claude -p \"List failing tests and likely causes\" --output-format json",
  "",
  "# .claude/settings.json (committed)",
  "{ \"permissions\": {",
  "    \"allow\": [\"Bash(npm test:*)\", \"Bash(npm run lint)\"],",
  "    \"deny\":  [\"Read(./.env)\", \"Read(./secrets/**)\", \"Bash(curl:*)\"] } }"
 ],note:"Deny rules win over allow rules; managed enterprise settings override local ones."},
 cs:{s:"A team wants Claude Code to run tests without asking each time but never read `.env` files or push to git.",w:"Run everyone in bypassPermissions mode for speed.",r:"Add allow rules for the test commands and deny rules for `.env` and `git push` in the shared `.claude/settings.json`. Keep normal permission mode; bypass is for isolated sandboxes."},
 c:["Surfaces: CLI, desktop, IDE, web, mobile.","--continue, --resume, fork; /clear and /compact.","CLAUDE.md levels plus @imports; /memory to inspect.","settings.json: user, project, local, managed; allow, ask, deny.","Headless with -p and JSON output for automation."],
 x:["Using bypassPermissions on a developer laptop.","Committing personal overrides instead of using settings.local.json.","Putting secrets where Claude can read them without deny rules."],
 q:[
  ["E","Which flag runs Claude Code non-interactively for a script?",["-p","--continue","--verbose","--plan"],"Print or headless mode."],
  ["E","Which file holds personal project settings that shouldn't be committed?",["`.claude/settings.local.json`","`.claude/settings.json`","`CLAUDE.md`","`.mcp.json`"],"Local settings stay out of git."],
  ["M","How do you stop Claude Code reading `.env` files across the team?",["A deny rule for Read(./.env) in the shared project settings","A sentence in CLAUDE.md","A comment at the top of .env","Plan mode"],"Permissions enforce; memory only asks."],
  ["M","Which permission mode lets Claude investigate and propose without editing files?",["plan","acceptEdits","bypassPermissions","default with auto-approve"],"Plan mode is read-only planning."],
  ["H","An enterprise policy denies a tool, but a developer's local settings allow it. What happens?",["The managed enterprise setting takes precedence and the tool is denied","Local settings win","Whichever was edited last wins","Claude asks the developer to choose"],"Managed settings sit at the top."]]},
{id:"3.2",t:"Claude Code Customization and Extension",
 why:"You'll be asked which extension mechanism fits a need: Skill, plugin, rules file, hook, subagent or slash command.",
 body:[
  "**Slash commands** (`.claude/commands/*.md`): a saved prompt you invoke by name, such as `/review`. Good for a repeatable prompt.",
  "**Skills** (`.claude/skills/<name>/SKILL.md` plus files): packaged know-how Claude loads when relevant or when invoked, optionally with scripts and references; frontmatter can restrict tools or run in a forked context. Good for procedures with supporting material.",
  "**Rules files** (`.claude/rules/*.md`, optionally path-scoped with `paths` globs): standing guidance that loads for matching files. Good for conventions tied to file types or areas.",
  "**Hooks** (configured in settings): shell commands run at lifecycle events such as PreToolUse, PostToolUse or Stop. Good when something must happen every time, such as running a formatter after edits or blocking a dangerous command.",
  "**Subagents** (`.claude/agents/*.md`): specialized agents with their own prompt, tools and isolated context. Good for delegated tasks like code review or test writing without cluttering the main session.",
  "**Plugins**: a bundle of any of the above (plus MCP servers) distributed through a marketplace so many repos and teams share them.",
  "Decision rule: deterministic means hook; procedure means Skill; prompt shortcut means command; file-scoped convention means rule; isolated specialist means subagent; distribution means plugin."
 ],
 ex:{t:"Picking the mechanism",code:[
  "\"Always run prettier after any file edit\"        -> hook (PostToolUse)",
  "\"Never allow rm -rf\"                             -> hook (PreToolUse) or deny rule",
  "\"/changelog: draft release notes from commits\"  -> slash command",
  "\"How we write DB migrations, with templates\"    -> Skill",
  "\"Rules for *.tf files only\"                     -> rules file with paths",
  "\"A security reviewer with read-only tools\"      -> subagent",
  "\"Share all of the above with 40 repos\"          -> plugin",
  "",
  "# .claude/settings.json hook example",
  "{ \"hooks\": { \"PostToolUse\": [ { \"matcher\": \"Edit|Write\",",
  "    \"hooks\": [ { \"type\": \"command\", \"command\": \"npx prettier --write .\" } ] } ] } }"
 ],note:"Choose by need: guarantee, procedure, shortcut, scope, isolation or distribution."},
 cs:{s:"A team adds \"always run the linter after editing\" to CLAUDE.md. Claude forgets it about a third of the time.",w:"Move the instruction to the top of CLAUDE.md in bold.",r:"Use a PostToolUse hook on Edit and Write that runs the linter. Memory instructions are followed most of the time; hooks run every time."},
 c:["Command for a saved prompt.","Skill for a procedure with supporting files.","Rules file for scoped conventions.","Hook for must-happen-every-time behavior.","Subagent for isolated specialist work.","Plugin to distribute bundles."],
 x:["Using CLAUDE.md for guarantees.","Building a plugin when one repo needs one command.","A subagent where a simple command would do."],
 q:[
  ["E","Which mechanism guarantees a formatter runs after every edit?",["A PostToolUse hook","A line in CLAUDE.md","A slash command","A Skill description"],"Hooks are deterministic."],
  ["E","How do you share commands, Skills and hooks across many repositories?",["Package them as a plugin","Copy files manually into each repo","Put them in user memory","Email them"],"Plugins distribute bundles."],
  ["M","You want a reviewer with read-only tools whose verbose work stays out of the main session. Best fit?",["A subagent with restricted tools","A rules file","A PostToolUse hook","A project CLAUDE.md section"],"Isolated specialist."],
  ["M","Conventions apply only to files under `infra/`. Best fit?",["A rules file with `paths` scoped to infra/**","A global hook","A plugin","A slash command"],"Path-scoped rules."],
  ["H","A procedure for creating migrations needs templates and a validation script. Best mechanism?",["A Skill folder with SKILL.md, templates and the script","A single slash command","A PreToolUse hook","A CLAUDE.md paragraph"],"Skills bundle instructions with resources."]]}
]});
