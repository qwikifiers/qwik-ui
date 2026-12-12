---
name: qwik-ui-component-testing
description: Use when writing, regrouping, running or debugging Qwik UI's headless browser tests, their test pages, or the headless type tests.
---

# Qwik UI Component Testing

## Where Things Live

- Tests: `packages/kit-headless/src/components/<component>/<component>.test.ts`, with a test driver
  in `<component>.driver.ts` and shared helpers in `packages/kit-headless/src/utils/test-utils.ts`.
- Test pages: `apps/website/src/routes/docs/headless/<component>/examples/`. Docs examples double as
  test pages; a page that only serves tests is named `test-*.tsx`. The test server serves
  `examples/<file>.tsx` at `/headless/<component>/<file>`.
- Type tests: `packages/kit-headless/type-tests/*.tsx`, compiled by `pnpm exec nx type-test headless`.

## Grouping And Naming

- Group the tests in top-level `describe` blocks by area: `Mouse Behavior`, `Keyboard Behavior`,
  `Props`, `Forms`, `A11y`, `Styles`, and so on.
- Name each test GIVEN → WHEN → THEN, in the words a user would use.
- When tests share a GIVEN, put them in a `describe('GIVEN …')` block inside their area, and start
  their names at WHEN.

```ts
test.describe('Keyboard Behavior', () => {
  test.describe('GIVEN a carousel with a pagination control', () => {
    test(`WHEN the first bullet is focused and the right arrow key is pressed
          THEN focus should move to the next bullet`, async ({ page }) => {
      // …
    });

    test(`WHEN the 2nd bullet is focused and the left arrow key is pressed
          THEN focus should move to the previous bullet`, async ({ page }) => {
      // …
    });
  });
});
```

- Keep a file's way of writing names: multi-line template literals stay multi-line.
- A test that moves to another block keeps the `test.use`, `beforeEach` or `skip` it ran with.
- Regroup existing tests in a commit of their own, before the change that needs it, without touching
  the test bodies.

## Running

Start the component test server, then run a component's tests against it:

```bash
pnpm dev.ct
```

```bash
pnpm exec playwright test -c packages/kit-headless/playwright.config.ts --project=logic packages/kit-headless/src/components/select/
```

- `-g "<part of a name>"` runs the matching tests; `--repeat-each=5` shows a flaky one.
- `BASE_URL=http://localhost:<port>` points the tests at a server on another port.
- `pnpm test.pw.headless --skip-nx-cache` runs every test. Without `--skip-nx-cache`, Nx can replay
  an old result from its cache.

## Traps

- The test server only serves a page added after it started once it restarts.
- A page that crashes the server render, such as a `Tabs.Panel` holding a plain function component,
  takes the server down for every test that runs after it.
- On a cold server (empty `node_modules/.vite/apps/component-tests`), Vite can find dependencies late
  and reload a page in the middle of a test.
- Qwik handlers run async: wait for each step's visible effect before the next step.
- After a mouse click, the pointer stays where it clicked, so a list that opens under it gets
  hovered. In keyboard tests, press keys on a locator or move the mouse away first.
- A race that only shows on a page's first interaction needs a fresh page for each attempt:
  `expect(…).toPass()` hides it.
- To prove that something doesn't wait for a slow step, make the step never end
  (`new Promise<void>(() => undefined)`): with a finite delay, the slow path can still catch up
  before the test looks.

## Verification

Run a new test on the code before the fix and see it fail for the expected reason, then pass with
the fix. Run the component's whole test file before opening a PR.
