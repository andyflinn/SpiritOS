# The input field rules module

Its test is `./script.js`; the module is `../script.js`, one of the general rule modules, split by topic: a new standard is a new folder, not a longer file.

Its test plants a tiny script that breaks a rule and one that keeps it, so a module that passes everything is red.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Handed a planted script that makes an input and hands it to `fieldInput.attach` with the full path of a type file under `spirit/type/string/`, *"each input field it makes is handed to fieldInput.attach with the full path of its field's type file"* is green; handed one that hands it `'text'`, red.
- *"its requires list names, by its full path, the type file of every field it hands to fieldInput.attach"*: the type file stands in the script's requires list, what spirit/path's scriptsNamedIn reads from its code, whether it is handed to spirit.requireScript directly or through a list it loads.
- The fields the relay serves are exempt, so that as much as possible is supplied by the home node: `spirit/script.js` and `spirit/shell/seal/script.js`, the two files the relay serves a logged-out face. Handed a planted `spirit/script.js` with a bare input, the rule makes no field check; the same input in another script is red.
