# The element code rules module

goal/G49.27. Its test is `./script.js`; the module is `../script.js`, its checks moved from the one general rules module (the old generalRules module, split by topic: *"the 191 checks of today's general file are split by topic into such modules; a new standard is a new folder, not a longer file"*).

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- **What it changes, it listens for, through a child on a branch** (goal/G47.1; wsl, of the model table: *"the list it mounts ... is what shows the result, so it does listen, through its child"*; cw: *"A child it mounts on a branch counts as its listening"*). In a scratch tree (as the module rules' test makes it), `spirit/testicle/run/none/script.js` runs this module alone. Three planted elements in `spirit/element/zzListen/`: `child.js`, which loads the search element and makes its search on a branch worked out from the name it is handed; `writer.js`, which writes, requires `child.js` and hands it a branch by name; and `deaf.js`, which writes and has no watch, no search and no child. Handed `writer.js`, *"it sends writes and watches the store"* is green; handed `deaf.js`, red.

- **A CodeMirror stands in a text-view fill place** (Andy, goal/G49.60: *"why can't that be a general test, i keep having to harp on that shit EVERY SINGLE TIME"*, after the 📖 tab did not fill its pane): an element script that makes a CodeMirror, `spirit/element/codeMirror.js` `create`, must make it in a place of class `text-view fill` (shell.css, rule 16), or CodeMirror keeps its own 300 px height. Planted in `spirit/element/zzCodeMirror/`: `fills.js` makes the place first, green; `bare.js` hands `create` a plain div, red. The check's title: *"its CodeMirror stands in a text-view fill place: made in a bare host it keeps its own 300 px height"*.
