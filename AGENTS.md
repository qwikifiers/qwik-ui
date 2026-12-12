# Qwik UI agents reference, instructions and rules

> Canonical source for repo-wide AI coding agent rules. For contributor setup, see
> [CONTRIBUTING.md](./CONTRIBUTING.md). For area-specific workflows, load the relevant
> `.agents/skills/*/SKILL.md` file.

## Source Of Truth

- This file holds the repo-wide guidance for every agent. Edit it by hand; `CLAUDE.md` only imports
  it.
- Skills live in `.agents/skills/<name>/`. `.claude/skills` is a committed symlink to that folder,
  so Claude Code and Codex read the same files with no setup step.

## Project Snapshot

Qwik UI is a library of accessible components for Qwik. The headless kit (`@qwik-ui/headless`)
brings behavior, focus handling and ARIA without styles; the styled kit (`@qwik-ui/styled`) adds
styles, and the `qwik-ui` CLI copies its components into apps. Qwik UI is built on Qwik v1
(`@builder.io/qwik`), and its packages are in beta (`0.x`).

Key concepts: resumability, QRLs, `$`-suffixed boundaries, signals, `sync$` handlers, and inline
`Root` components that read their children.

## Monorepo Map

- Base branch for PRs: `main`.

| Package             | Path                    | Notes                                                           |
| ------------------- | ----------------------- | --------------------------------------------------------------- |
| `@qwik-ui/headless` | `packages/kit-headless` | Headless components, their browser tests and type tests         |
| `@qwik-ui/styled`   | `packages/kit-styled`   | Styled components                                               |
| `qwik-ui`           | `packages/cli`          | CLI that sets up apps and copies styled components into them    |
| `@qwik-ui/themes`   | `packages/themes`       | Themes for the styled kit                                       |
| `@qwik-ui/utils`    | `packages/utils`        | Shared helpers                                                  |
| `@qwik-ui/website`  | `apps/website`          | Docs site, private; its `examples/` folders are also test pages |
| `componentTests`    | `apps/component-tests`  | Server that serves the example pages to the browser tests       |

Use Qwik v1 APIs and imports (`@builder.io/qwik`, `@builder.io/qwik-city`).

## Setup And Iteration Loop

### Getting started

```bash
pnpm i
```

### Iterating

```bash
# Docs site with every example
pnpm dev

# Component test server on http://localhost:5173: it serves
# apps/website/src/routes/docs/<kit>/<component>/examples/<file>.tsx at /<kit>/<component>/<file>
pnpm dev.ct

# Focused headless test, against the running test server
pnpm exec playwright test -c packages/kit-headless/playwright.config.ts --project=logic packages/kit-headless/src/components/select/

# Type tests of the headless kit's public types
pnpm exec nx type-test headless
```

The test server only serves a page added after it started once it restarts.

### When making a PR

```bash
# Every headless browser test
pnpm test.pw.headless --skip-nx-cache

# Headless type tests
pnpm exec nx type-test headless

# Lint
pnpm lint

# Build the headless kit
pnpm build.headless

# Add a changeset
pnpm change
```

If any of those fail, fix and push your changes.

Open the PR and write its description with the `qwik-ui-pull-request` skill.

## Rules

Favor small, behavior-shaped changes with regression proof.

### Guidance Freshness

- If a skill or reference you used is stale, incomplete, or contradicted by current source, update
  `AGENTS.md` or the skill before finishing the task unless the user explicitly restricted the
  scope.
- Keep new durable lessons in the most specific skill or reference that future agents are likely to
  load. Do not add area-specific details to these always-on rules unless they affect most tasks.
- Only add a lesson to a skill when it generalizes to future tasks. Keep single-PR specifics in the
  code and its tests, not in a skill.
- Write those notes **prescriptively**: the invariants to keep, the traps that cause false passes,
  where things live, and how to verify, rather than how the code currently works. Omit "don't do X"
  prohibitions for anything a test already enforces.
- When updating guidance, load the `qwik-ui-guidance-maintenance` skill.

### Skill Selection

Load the relevant skill before non-trivial work in that area:

| Skill                          | Use when                                                                   |
| ------------------------------ | -------------------------------------------------------------------------- |
| `qwik-ui-headless-development` | Editing or reviewing headless components in `packages/kit-headless/src/**` |
| `qwik-ui-component-testing`    | Writing, regrouping, running or debugging headless tests and their pages   |
| `qwik-ui-docs-development`     | Writing or editing docs pages and examples in `apps/website`               |
| `qwik-ui-guidance-maintenance` | Editing `AGENTS.md`, `.agents/skills/**`, or stale skill content           |
| `qwik-ui-plan`                 | Planning a change                                                          |
| `qwik-ui-security-review`      | A change touches a trigger listed under Security And Supply Chain          |
| `qwik-ui-pull-request`         | Opening a PR, or writing or updating its description                       |
| `qwik-ui-issue-triage`         | Triaging open issues: labels, priority, reproduction requests              |

If no skill fits, stay with these repo-wide rules and inspect local source before changing code.

If a skill above is not loadable (for example in a checkout without symlinks), read it directly at
`.agents/skills/<name>/SKILL.md`.

Keep the `qwik-ui-` prefix on skill names. Agents list them beside user and plugin skills, so the
prefix keeps the list unambiguous.

### Changesets

When a change affects published packages, add a changeset under `.changeset/` with `pnpm change`.

- `patch` for bug fixes: focus on the issue rather than the solution.
- `minor` for new features, and for breaking changes while the packages are on `0.x`: explain the
  feature, or what breaks and how to migrate.
- Test-only and docs-only changes get no changeset.
- Keep the message to one or two short sentences, in lowercase (e.g. `fix:`), with no internals.

### Commits

- Use conventional commits (`fix(select):`, `test(tabs):`, `docs:`).
- One coherent set of changes per commit. Do not fold an unrelated fix into a commit for another
  change.
- Fixes that are independent of the branch's main change get their own commits, placed before it,
  so they can be reviewed and cherry-picked on their own.
- Write the subject as a short imperative summary. The body explains the "why" tersely when it is
  not obvious from the subject.
- When a branch has grown out of that shape, rewrite it into that order before review instead of
  stacking fix-up commits.

### Code Quality

#### Sanity

- Keep your code DRY.
- Do not leave debug logging or temporary names in the final diff.
- Only add comments for crucial information that is not self-explanatory, in one short sentence
  (10-ish words). Focus on the why, not the implementation.

#### Naming

- Keep existing public API names unless the task is intentionally changing the API.
- Name tests in their reader's words: product terms for component behavior, the codebase's terms
  for types and internals. Headless tests follow the grouping and naming in the
  `qwik-ui-component-testing` skill.

#### Control Flow

- Prefer early returns and guard clauses to nesting, so the main path stays at the outer
  indentation level.

#### Modularity

- Extract a helper only when two or more places call it, or when its name tells the reader
  something the code does not. Code used once that reads clearly stays inline.
- To name a step used once, prefer a named `const` to a function.
- Keep helpers close to their first use unless they are shared across files.

### Code Style

Prettier and ESLint define style. Test files:

| Pattern            | Usage                                             |
| ------------------ | ------------------------------------------------- |
| `*.test.ts`        | Headless browser tests, run by Playwright         |
| `type-tests/*.tsx` | Headless type tests, compiled by `nx type-test`   |
| `*.spec.ts`        | Unit tests in `packages/utils` and `packages/cli` |

### Qwik v1 Workarounds

Fix a Qwik v1 bug inside Qwik UI, never in Qwik v1, and mark the code with a one-line
`// Workaround:` comment that says what it works around.

### Security And Supply Chain

Treat security-sensitive changes as behavior changes even when they look like config, dependency,
or CI maintenance. Load the `qwik-ui-security-review` skill and pause for a focused security pass
when a change touches:

- HTML output, raw HTML (`dangerouslySetInnerHTML`), URLs, or the files the CLI writes
- dependency versions, lockfiles, package manager settings, release or publishing scripts, or build
  tooling
- GitHub Actions, workflow permissions, tokens, secrets, cache keys, artifact upload/download, or
  deployment credentials

### Test Driven Development

Use test-driven development for behavior changes and bug fixes.

#### Required Workflow

1. Identify the observable behavior or invariant before editing implementation code.
2. Add or update the closest focused test that proves the behavior.
3. Run that test before the implementation change when feasible and confirm it fails for the
   expected reason.
4. Make the smallest implementation change that satisfies the test.
5. Rerun the focused test and keep iterating until it passes.
6. Run any broader verification required by the touched surface, such as type tests, the docs
   site's types, or other components built on the code you changed.

#### Test Selection

- Use a headless browser test against a test page for component behavior: mouse, keyboard, focus,
  ARIA, forms, props and callbacks.
- Use a type test for a public type change that no browser can show.
- Use a `*.spec.ts` unit test for utils and the CLI.
- When the behavior depends on a server render, test a page the server renders, not only one built
  in the browser.

#### Exceptions

Docs-only, rules-only, formatting-only, dependency metadata, and generated-output maintenance
changes do not need a failing product test first. They still need the narrowest relevant
verification, such as formatting or the docs site's types.

### Outside Contributors

When the user has no write access to qwikifiers/qwik-ui and the change would be `P1` or `P2` (see
Priority Labels in `CONTRIBUTING.md`), warn them before starting: the team will likely close or
redo such a PR. Offer an issue with a minimal reproduction instead, as the `qwik-ui-pull-request`
skill describes.

### Boundaries

- Preserve user work and unrelated changes. Do not reset or revert unrelated files.
- Keep edits scoped to the package and the verification surface implied by the task.
- Do not commit `.only` tests.

### No Hydration Terminology

Qwik does not hydrate, it resumes. Never use hydration vocabulary ("hydration", "hydrated",
"rehydration", "partial hydration") for Qwik or Qwik UI, even casually or by analogy. Use Qwik's
terms instead: "resumability", "resume", "serialization", "deserialization", "lazy execution".

The word may appear only to contrast Qwik with frameworks that hydrate: "Unlike frameworks that
hydrate on the client, Qwik resumes from serialized state."
