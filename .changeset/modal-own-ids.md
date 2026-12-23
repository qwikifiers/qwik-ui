---
'@qwik-ui/headless': patch
---

fix: a Modal keeps its name and description when `Modal.Title` or `Modal.Description` has its own `id`, or when `Modal.Panel` has its own `aria-labelledby` or `aria-describedby`.
