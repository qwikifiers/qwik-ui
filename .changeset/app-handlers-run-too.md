---
'@qwik-ui/headless': patch
---

fix: an `onKeyDown$`, `onClick$` or `onFocus$` passed to `Accordion.Trigger`, an `onClick$` passed to `Carousel.Step`, and an `onClick$` passed to `Checkbox.Root` now run alongside the component's own handlers instead of replacing them.
