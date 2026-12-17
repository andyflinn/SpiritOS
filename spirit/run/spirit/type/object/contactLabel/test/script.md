# spirit/type/object/contactLabel/script.js

The type spirit.type.object.contactLabel (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): a contact's key with the own name given it and the caption shown. It is the reply of `contact/label.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `publicKey` "spirit/type/string/IDNew/script.js"; `myLabel` "spirit/type/string/label/script.js"; `caption` "spirit/type/string/label/script.js".
- A value missing any of publicKey, myLabel, caption is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
