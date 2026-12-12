---
'@qwik-ui/headless': patch
---

fix: Tabs call `onSelectedIndexChange$` and `onSelectedTabIdChange$` once per change, and no longer on page load.
