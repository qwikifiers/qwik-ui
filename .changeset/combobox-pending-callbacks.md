---
'@qwik-ui/headless': patch
---

fix: while a Combobox's `onOpenChange$`, `onInput$` or `onChange$` runs, the list still opens and the page keeps updating.
