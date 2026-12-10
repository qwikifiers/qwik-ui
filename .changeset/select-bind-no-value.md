---
'@qwik-ui/headless': patch
---

fix: a Select's `bind:value` and `bind:displayValue` now accept a signal that starts with no value, such as `useSignal<string>()`.
