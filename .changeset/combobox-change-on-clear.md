---
'@qwik-ui/headless': patch
---

fix: a Combobox calls `onChange$` when its value is cleared: with `""` when the text is deleted, or `[]` when the last option is unpicked.
