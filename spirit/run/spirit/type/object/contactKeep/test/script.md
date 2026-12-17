# spirit/type/object/contactKeep/script.js

The type spirit.type.object.contactKeep (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): a contact's key with whether it is kept and whether it is blocked. It is the reply of `contact/accept.json`, `contact/block.json`, `contact/unblock.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `publicKey` "spirit/type/string/IDNew/script.js"; `keep` "spirit/type/boolean/script.js"; `blocked` "spirit/type/boolean/script.js".
- A value missing any of publicKey, keep, blocked is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
