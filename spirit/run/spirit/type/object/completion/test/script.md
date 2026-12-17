# spirit/type/object/completion/script.js

The type spirit.type.object.completion (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): a chat completion's answer: status, body, whether finished, and the thinking. It is the reply of `api/openaichat/complete.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `status` "spirit/type/number/integer/script.js"; `body` "spirit/type/string/fileContent/script.js"; `finished` "spirit/type/boolean/script.js"; `thinking` "spirit/type/string/fileContent/script.js".
- A value missing any of status, body, finished, thinking is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
