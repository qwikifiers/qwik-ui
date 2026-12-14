# Contribution Guidelines

We would love for you to contribute to this project.
As a contributor, here are the guidelines we would like you to follow 👇

### Be Kind - Code of Conduct

Please, read and follow our [Code of Conduct](CODE_OF_CONDUCT.md) to help us keep this project open and inclusive.

### Found a bug? Want a feature? - Submit an Issue

[Choose an issue template](https://github.com/qwikifiers/qwik-ui/issues/new/choose) to file a bug report / feature request.

## Triaging Issues

New issues get `STATUS-1: needs triage`. Maintainers then give each one a type (`TYPE: bug` or `TYPE: enhancement`), its packages (`PKG: headless`, `PKG: styled kit`, …) and one priority label, and use the status labels for the rest:

- `STATUS-2: …`: waiting for someone or something, such as `STATUS-2: needs reproduction` or `STATUS-2: missing info`. A bot asks the reporter for what's missing, and the issue may be closed after 14 days without it.
- `STATUS-3: …`: the final state, such as `STATUS-3: duplicate` or `STATUS-3: works as expected`.

Maintainers can triage with an agent: the `qwik-ui-issue-triage` skill in [.agents/skills/](./.agents/skills/) explains how.

## Priority Labels

Maintainers give each issue and PR one priority label. `P1` and `P2` items go on the [Qwik UI Development board](https://github.com/orgs/qwikifiers/projects/1). When unsure between two labels, pick the less urgent one.

- **`P1` Critical**
  - Issue: urgent, such as a security problem or a broken release, or a bug that breaks a component for every app that uses it.
  - PR: not necessarily urgent, but other maintainers must review it carefully. A rework of a mechanism many components share, with a high risk of bugs or of breaking current APIs (popovers and floating panels, item lists and their `bind:` values, focus traps, page scroll locks), a breaking change, or a large change in one of those areas.
- **`P2` Important**
  - Issue: a regression in a released version, a component that breaks with no workaround, or a bug or missing feature that many users hit.
  - PR: it matters, and a normal review is enough. A new feature, or 2000+ added or removed lines of lower-risk code, lockfile and generated files aside.
- **`P3` Minor**
  - Issue: a bug or request with limited reach.
  - PR: any other fix or feature, including a small fix in one of the areas above.
- **`P4` Nice to have**
  - Issue: small things such as typos, cosmetic issues and nice-to-haves.
  - PR: docs, chores, typos.

A PR from a branch of this repo that fixes an open `P1` or `P2` issue joins the board whatever its own label.

### `P1` and `P2` work

For a `P1` or `P2` change, open an issue first with the bug template. Explain the problem and the current behavior, link a minimal reproduction (a repository, or a StackBlitz from [qwikui.com/repro](https://qwikui.com/repro), with only the code needed to reproduce the problem, in full), and pick the priority you'd give it. We will likely close or redo a PR at these levels ourselves, so a clear issue helps us most. You can still open a PR.

## AI Assistants

The repo-wide agent guidance lives in [AGENTS.md](./AGENTS.md); `CLAUDE.md` only imports it. Task skills live in [.agents/skills/](./.agents/skills/), where Codex reads them, and `.claude/skills` is a symlink to that folder for Claude Code. Edit these files by hand; nothing is generated.

On Windows, turn on Developer Mode and run `git config --global core.symlinks true` before you clone, so the `.claude/skills` symlink works.

## Ready to contribute a Pull Request (PR)?

### 1. Make sure you aren't duplicating someone else's efforts.

- [Look out for existing PRs](https://github.com/qwikifiers/qwik-ui/pulls)

### 2. Make sure your idea is the right way to solve the issue.

[Look out for existing issues](https://github.com/qwikifiers/qwik-ui/issues) that may describe the problem you're fixing, or document the design for the feature you'd like to add.

Please, consider [creating an issue](https://github.com/qwikifiers/qwik-ui/issues/new) if you can't find anything.

Discussing the design up front helps to ensure that we're ready to accept your work.

### 3. Fork this repo and create a branch.

- Hit the "Fork" button (top-right of the GitHub repository).

![image](https://user-images.githubusercontent.com/1430726/95460679-ec014400-097d-11eb-9a7a-93e0262d37d9.png)

- git clone your fork

```shell
git clone YOUR_FORK_URL
```

Get your URL by from here 👇

![image](https://user-images.githubusercontent.com/1430726/95461173-94afa380-097e-11eb-9568-dc986e050de6.png)

- Create a new branch locally in your fork's repo

```shell
git checkout -b pr-my-fix-branch main
```

### 4. Run the library

- From the root of the project run the install script:

```shell
pnpm install
```

- Then run the dev script to get the qwik-ui documentation site in dev mode:

```shell
pnpm dev
```

- Visit the URL printed in the console and you'll have a page opened with the suite of widgets.

- Once you made some changes in either package (`headless` or `styled`) or the documentation website (`apps/website`), you will see them immediately reflected on the page.

Alternatively, if your only goal is to add a new component, or add new tests to an already existing component, you can run the component test server for significant speed improvements:

```shell
pnpm dev.ct
```

This mode is a lot more bare bones and requires more background knowledge to use effectively, so keep the following things in mind:

- Familiarize yourself with the following directory structure:

```shell
apps/website/src/routes/docs/[KIT]/[COMPONENT]/examples/
```

- This is the _only place_ where you can add files. So if you wanted to add an example called 'hero' to the headless select component, that file needs to have the following structure:

```shell
apps/website/src/routes/docs/headless/select/examples/hero.tsx
```

- Remember to follow the component test server's URL structure. The default message on the "home page" of the dev server is a reminder of how to use the address bar to view the file you want. By default it would have this structure:

```shell
http://localhost:5173/[KIT]/[COMPONENT]/[FILE]
```

- So if you wanted to see the hero example for the headless select you would go here:

```shell
http://localhost:5173/headless/select/hero
```

- TLDR: any file in 'apps/website/src/routes/docs/[KIT]/[COMPONENT]/examples/[FILE]' is served on '/[KIT]/[COMPONENT]/[FILE]'

Below is a list of other commands that you might find useful:

- Build the qwik-ui documentation:

```shell
pnpm build
```

- Preview of the qwik-ui documentation (no HMR):

```shell
pnpm preview
```

- Build the Cloudfare version of the qwik-ui documentation

```shell
pnpm build.cloudflare
```

- Preview the Cloudfare build of the qwik-ui documentation (no HMR)

```shell
pnpm preview.cloudflare
```

### 5. Make sure you add / modify tests

Run either command to make sure there aren't any errors. Both commands run the Playwright tests, but the second one will open Playwright in [UI mode](https://playwright.dev/docs/test-ui-mode)

```shell
pnpm test.pw.headless --skip-nx-cache
```

```shell
pnpm test.pw.headless --skip-nx-cache --ui
```

Keep in mind that currently all tests use Playwright and use the following naming convention:

```shell
component.test.ts
```

Group and name the tests as the [component testing skill](./.agents/skills/qwik-ui-component-testing/SKILL.md#grouping-and-naming) explains: `describe` blocks by area, a `describe('GIVEN …')` block for tests that share a setup, and test names in GIVEN → WHEN → THEN.

### 6. Added a "changeset"

**6.1.** Run the following command to create a changeset:

```shell
pnpm change
```

**6.2.** Choose the packages that should be included in the changeset

**6.3** Choose the specific packages for each type of change

(hit `Enter` if you need to skip to the next option)

- `major` for breaking changes
- `minor` for new features
- `patch` for bug fixes

**6.4.** Prefix your change title with one of these:

- `FEAT:` or `feat:` for features
- `FIX:` or `fix:` for bug fixes
- `DOCS` or `docs:` for documentation

**6.5.** Modify the created MD file

After the `change` command runs, a new MD file will be created under the `.changeset` folder.

Please modify this file to include a descriptive message of the changes you made.

You can even add code examples if you need do, to describe a new feature for example. (pun intended 😉)

The prefix and this elaborated description will be used to create the changelog files and release notes, so please give them love. 💗😊

---

#### ❓ "What if my PR is not a significant change?"

If you made small changes like fixing typos, CI config, prettier, etc, you can run `pnpm change add --empty` to generate an empty changeset file to document
your changes.

---

### 7. Commit and push your branch to GitHub:

```shell
git commit -m "Your descriptive message of the change"
git push origin pr-my-fix-branch
```

### 8. Create a PR

In GitHub, create a pull request for `qwikifiers/qwik-ui:main`.

Make sure you check the following checkbox "Allow edits from maintainers" -

![image](https://user-images.githubusercontent.com/1430726/95461503-fbcd5800-097e-11eb-9b55-321d1ff0e6bb.png)

#### If you need to update your PR for some reason

- Make the required updates.

- Re-run the tests to ensure tests are still passing:

```shell
pnpm test.pw.headless --skip-nx-cache
```

- Merge the `main` branch if your branch is out of date

  ```shell
  git merge main
  git push
  ```

### 9. Sign the CLA

You will be asked to sign a [CLA (Contributor License Agreement)](/CLA.md) as part of the PR process, if you haven't already signed it.

Simply submit a comment on your PR with the following text:

```
I have read the CLA Document and I hereby sign the CLA
```

The CLA assistant will automatically add your signature [here](/cla-signs/v1/cla.json) and push a commit to the main branch.

### 10. After your PR is merged - delete your branches

After your pull request is merged, you can safely delete your branch and pull the changes from the main (upstream) repository:

- Delete the remote branch on GitHub either through the GitHub web UI or your local shell as follows:

  ```shell
  git push origin --delete pr-my-fix-branch
  ```

- Check out the `main` branch:

  ```shell
  git checkout main -f
  ```

- Delete the local branch:

  ```shell
  git branch -D pr-my-fix-branch
  ```

- Update your `main` with the latest upstream version:

  ```shell
  git pull --ff upstream main
  ```

### 11. That's it! Thank you for your contribution! 🙏💓

[commit-message-format]: https://docs.google.com/document/d/1QrDFcIiPjSLDn3EL15IJygNPiHORgU1_OOAqWjiDU5Y/edit#

## Running in your own app

Sometimes you may not face an issue after running the build process, but your consumer app still might.

When that is the case, you can use npm linking to link your own app to your forked version of qwik-ui.

### 1. Link your fork

Inside the root of **your qwik-ui branch** run:

```
pnpm link.dist
```

### 2. Link your app

Inside the root of **your project** run:

```
pnpm install
pnpm link --global @qwik-ui/headless
```
