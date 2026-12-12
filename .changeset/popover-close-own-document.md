---
'@qwik-ui/headless': patch
---

fix: `Popover.Close` no longer reads the global `document`, so a click on it also works in Qwik's test DOM.
