---
'@qwik-ui/headless': patch
---

fix: the Collapsible, Toggle, and Dropdown checkbox items and radio groups call their change callbacks once per change, and not on page load. A Toggle also calls `onPressedChange$` when its parent changes it.
