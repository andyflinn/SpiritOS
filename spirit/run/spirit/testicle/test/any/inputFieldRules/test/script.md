# The input field rules module

goal/G49.27. Its test is `./script.js`; the module is `../script.js`, its checks moved from the one general rules module (the old generalRules module, split by topic: *"the 191 checks of today's general file are split by topic into such modules; a new standard is a new folder, not a longer file"*).

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Handed a planted script that makes an input and hands it to `fieldInput.attach` with the full path of a type file under `spirit/type/string/`, *"each input field it makes is handed to fieldInput.attach with the full path of its field's type file"* is green; handed one that hands it `'text'`, red.
- *"its requires list names, by its full path, the type file of every field it hands to fieldInput.attach"*: the type file stands in the script's requires list, what spirit/path's scriptsNamedIn reads from its code (goal/G49.75), whether it is handed to spirit.requireScript directly or through a list it loads.
- The fields the relay serves are exempt: `spirit/script.js` and `spirit/shell/seal/script.js`, the two files the relay serves a logged-out face (goal/G43.18). Andy, Q10 of goal/G49.70: *"I'd rather exempt fields served by the relay from rules, so that as much as possible is supplied by the home node"*. Handed a planted `spirit/script.js` with a bare input, the rule makes no field check; the same input in another script is red.
