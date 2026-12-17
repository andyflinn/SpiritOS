# spirit/type/object/posted/script.js

The type spirit.type.object.posted (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): a posted payload's hash. It is the reply of `peer/post.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `hash` "spirit/type/string/hex/script.js".
- A value missing any of hash is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
