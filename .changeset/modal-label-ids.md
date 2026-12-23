---
'@qwik-ui/headless': minor
---

fix!: `Modal.Title` and `Modal.Description` no longer take an `id`, which left the dialog without a name for screen readers. `Modal.Panel` takes your own `aria-labelledby` and `aria-describedby` instead.
