---
'@qwik-ui/headless': minor
---

fix: Collapsible roots and Accordion items are no longer live regions, so screen readers stop announcing every change inside them. Pass `aria-live` to keep the old behavior.
