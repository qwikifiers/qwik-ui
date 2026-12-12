---
'@qwik-ui/headless': patch
---

fix: `bind:open` on Select and Dropdown, and `bind:checked` and `bind:value` on Dropdown items, now follow what the user does. An Accordion's `bind:value` turns `null` when its open item closes.
