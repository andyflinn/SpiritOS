# spirit/type/object/suiteVerdict/script.js

The type spirit.type.object.suiteVerdict (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): a suite's verdict for one script: script, suite and success. It is the reply of `app/testicle/suite.set.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `script` "spirit/type/string/fileContent/script.js"; `suite` "spirit/type/string/fileContent/script.js"; `success` "spirit/type/boolean/script.js".
- A value missing any of script, suite, success is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
