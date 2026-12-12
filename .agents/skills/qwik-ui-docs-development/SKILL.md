---
name: qwik-ui-docs-development
description: Use when writing or editing Qwik UI's docs site in apps/website: component pages, their examples and showcase components, or snippets.
---

# Qwik UI Docs Development

## Where Things Live

- Component pages: `apps/website/src/routes/docs/<kit>/<component>/index.mdx`, with kits `headless`
  and `styled`.
- Examples: `<component>/examples/<name>.tsx`. A page shows one through the component that
  `<component>/showcase-components.tsx` exports for it (`<ShowcaseHero />` for `examples/hero.tsx`),
  which also shows its source.
- Example styles: `<component>/snippets/*.css`, imported at the bottom of an example, under
  `// internal`.
- The headless tests load the same example files: changing an example can change a test. Pages
  that only serve tests are named `test-*.tsx` and stay out of the docs.

## Writing

- Write for the developer using the component: what it does, its parts, props and data attributes,
  and a short example of each use.
- Show code the reader can copy: real imports, no placeholder names.

## Verification

```bash
pnpm dev
pnpm exec tsc --noEmit -p apps/website/tsconfig.app.json
pnpm exec prettier --check <changed files>
```

- The pre-commit hook formats `.ts` and `.tsx` files but not `.mdx`: run Prettier on `.mdx` files
  yourself.
- CI doesn't lint the website.
