# The element code rules module

Its test is `./script.js`; the module is `../script.js`, one of the general rule modules, split by topic: a new standard is a new folder, not a longer file.

Its test plants a tiny script that breaks a rule and one that keeps it, so a module that passes everything is red.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- **What it changes, it listens for, through a child on a branch**: a list it mounts that shows the result counts as its listening, through its child; a child it mounts on a branch counts as its listening. In a scratch tree (as the module rules' test makes it), `spirit/testicle/run/none/script.js` runs this module alone. Three planted elements in `spirit/element/zzListen/`: `child.js`, which loads the search element and makes its search on a branch worked out from the name it is handed; `writer.js`, which writes, requires `child.js` and hands it a branch by name; and `deaf.js`, which writes and has no watch, no search and no child. Handed `writer.js`, *"it sends writes and watches the store"* is green; handed `deaf.js`, red.

- **Only the CodeMirror element makes a CodeMirror**: no element script but `spirit/element/codeEditor/script.js` calls `CodeMirror(`; the element itself fills its host (its own test). Planted in `spirit/element/zzCodeMirror/`: `via.js` draws through the element, green; `direct.js` calls `window.CodeMirror(host, ...)`, red. The check's title: *"it draws no CodeMirror itself: the CodeMirror element, spirit/element/codeEditor/script.js, is the only one that makes one"*.
