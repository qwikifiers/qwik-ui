# AGENTS.md

Guidance for coding agents, and people, working in this repository. [CONTRIBUTING.md](./CONTRIBUTING.md) covers setup and the pull request process.

## Headless component tests

Each component's tests sit next to it, in `packages/kit-headless/src/components/<component>/<component>.test.ts`, with a test driver in `<component>.driver.ts`. They run in Playwright against pages in `apps/website/src/routes/docs/headless/<component>/examples/`. A page that only serves tests is named `test-*.tsx`.

### Grouping and naming

- Group the tests in top-level `describe` blocks by area: `Mouse Behavior`, `Keyboard Behavior`, `Props`, `Forms`, `A11y`, `Styles`, and so on.
- Name each test GIVEN → WHEN → THEN, in the words a user would use.
- When tests share a GIVEN, put them in a `describe('GIVEN …')` block inside their area, and start their names at WHEN.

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
- Regroup existing tests in a commit of their own, before the change that needs it, without touching the test bodies.

### Running them

Start the component test server, then run a component's tests against it:

```shell
pnpm dev.ct
```

```shell
pnpm exec playwright test -c packages/kit-headless/playwright.config.ts --project=logic packages/kit-headless/src/components/select/
```

- The server only serves a new test page after a restart.
- Qwik handlers run async: wait for each step's visible effect before the next step.
- After a mouse click, the pointer stays where it clicked, so a list that opens under it gets hovered.
