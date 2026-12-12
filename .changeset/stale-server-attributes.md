---
'@qwik-ui/headless': patch
---

fix: the Select, Combobox and Collapsible roots lose their `data-closed` when they first open, and a Separator drops `aria-orientation` when it turns horizontal or decorative.
