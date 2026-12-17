# spirit/type/object/scriptRow/script.js

The type spirit.type.object.scriptRow (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): a row of testicle's script table: name, hash and its class. It is the reply of `app/testicle/script.get.json`, `app/testicle/script.set.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `name` "spirit/type/string/file/script.js"; `hash` "spirit/type/string/hex/script.js"; `deleted` "spirit/type/boolean/script.js"; `changed` "spirit/type/number/integer/script.js"; `reClassify` "spirit/type/boolean/script.js"; `browserOnly` "spirit/type/boolean/script.js"; `nodeOnly` "spirit/type/boolean/script.js".
- A value missing any of name, hash, deleted, changed, reClassify, browserOnly, nodeOnly is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
