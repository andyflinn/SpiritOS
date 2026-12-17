# spirit/type/object/bundleEntryKey/script.js

The type spirit.type.object.bundleEntryKey (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): an entry of a bundle: its owner, label and path. It is the reply of `bundle/entry/add.json`, `bundle/entry/delete.json`, `bundle/entry/get.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `owner` "spirit/type/string/route/script.js"; `label` "spirit/type/string/label/script.js"; `path` "spirit/type/string/path/script.js".
- A value missing any of owner, label, path is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
