---
'@qwik-ui/headless': patch
---

fix: a Modal closed by the browser (the back gesture, Escape with focus outside it, or `dialog.close()`) now updates `bind:show`, runs `onClose$` and lets the page scroll again.
