---
'@qwik-ui/headless': patch
---

fix: when `Popover.Close` opens a Modal from its `onClick$`, closing the Modal gives focus back to the popover's trigger, even if `onClick$` is still running.
