# spirit/type/object/jobPublished/script.js

The type spirit.type.object.jobPublished (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): a job as a publish left it: its state, log, data and app. It is the reply of `publish.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `id` "spirit/type/string/path/script.js"; `kind` "spirit/type/string/word/script.js"; `status` "spirit/type/string/word/script.js"; `createdAt` "spirit/type/number/UTC/script.js"; `updatedAt` "spirit/type/number/UTC/script.js"; `log` [{"timestamp":"spirit/type/number/integer/script.js","message":"spirit/type/string/fileContent/script.js"}]; `data` "spirit/type/object/payload/script.js"; `module` "spirit/type/string/path/script.js?"; `app` "spirit/type/object/payload/script.js?".
- A value missing any of id, kind, status, createdAt, updatedAt, log, data is refused.
- module, app may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
