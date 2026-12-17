# spirit/type/object/labSlot/script.js

The type spirit.type.object.labSlot (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): a slot of testicle's lab: its id, state, holder, port, folder and since when. It is the reply of `app/testicle/lab.give.json`, `app/testicle/lab.hand.json`, `app/testicle/lab.restart.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `id` "spirit/type/string/word/script.js"; `state` "spirit/type/string/word/script.js"; `holder` "spirit/type/string/fileContent/script.js"; `port` "spirit/type/number/count/script.js"; `folder` "spirit/type/string/fileContent/script.js"; `since` "spirit/type/number/UTC/script.js".
- A value missing any of id, state, holder, port, folder, since is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
