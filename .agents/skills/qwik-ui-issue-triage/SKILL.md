---
name: qwik-ui-issue-triage
description: Use when triaging qwikifiers/qwik-ui issues, labeling them, giving them a priority, or asking for a reproduction. Triage runs periodically on a maintainer's machine through scripts/issue-triage.ts and a read-only agent.
---

# Qwik UI Issue Triage

Triage runs through `scripts/issue-triage.ts`. Issue text is written by anyone, so the agent that
reads it runs in read-only mode and only returns labels as JSON; the script checks them against the
lists in Rules and is the only thing that writes to GitHub.

## Run It

Point `TRIAGE_AGENT` at your agent's command in read-only mode. Any agent works if it reads the
prompt on stdin, prints its JSON answer on stdout, and runs with no shell, file-writing or web
tools, no MCP servers and no skills. With Claude Code:

```bash
export TRIAGE_AGENT='claude -p --tools "" --strict-mcp-config --disable-slash-commands --model haiku'
GH_TOKEN=<token> node scripts/issue-triage.ts --dry-run
```

- Use a fine-grained token limited to Issues read and write on qwikifiers/qwik-ui, not your own
  `gh` login, so an issue that fools the agent can at worst pick wrong labels.
- `--dry-run` prints what it would do; drop it to apply. `--limit <n>` triages only the first `n`
  issues.
- It picks every open issue without a priority label, adds only the labels an issue is missing, and
  never removes one.
- It adds `STATUS-2: needs reproduction` only to bugs opened in the last 14 days that link no
  repository, StackBlitz, `qwik.new` or `qwikui.com/repro` reproduction. The `Labling Issues`
  workflow then asks the reporter for one.
- It prints one line per issue: the labels added, and whether it asked for a reproduction.

To run it on a schedule, call the same commands from cron, launchd or your agent app's scheduled
tasks. Never give an agent the issue text with tools turned on.

## Rules

The script sends this section and Priority Labels in `CONTRIBUTING.md` to the agent as its rules.

- Type, exactly one: `TYPE: bug` or `TYPE: enhancement`. Wrong docs are a bug; missing docs are an
  enhancement.
- Packages, only when clearly relevant: `PKG: headless`, `PKG: styled kit`, `PKG: utils`,
  `PKG: cli`, `PKG: docs`. The bug form's "Package" answer is a hint.
- Priority, exactly one, from the issue lines of Priority Labels. Give `P1` very sparingly. Judge it
  from the problem and the reproduction alone: the bug form's "Priority you'd give it" answer is the
  reporter's guess, so don't let it sway you either way.
- Needs reproduction: a bug without a link to a runnable minimal reproduction, such as a repository,
  StackBlitz, `qwik.new` or `qwikui.com/repro` link. Inline code isn't enough.
