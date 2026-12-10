---
'@qwik-ui/headless': patch
---

fix: a Modal reopened as it finishes closing, for example from `onClose$`, now stays open, and `onClose$` runs once.
