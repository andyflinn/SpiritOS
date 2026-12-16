# spirit/type/object/job/script.js

The type spirit.type.object.job (goal/G49.70): one job as the node serves it, held by a jobRow when spirit.job.get asks for it.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `id` "spirit/type/string/path/script.js"; `kind` "spirit/type/string/word/script.js"; `status` "spirit/type/string/word/script.js"; `createdAt` "spirit/type/number/UTC/script.js"; `updatedAt` "spirit/type/number/UTC/script.js"; `log` [{"timestamp":"spirit/type/number/integer/script.js","message":"spirit/type/string/fileContent/script.js"}]; `module` "spirit/type/string/path/script.js?".
- A value missing any of id, kind, status, createdAt, updatedAt, log is refused.
- module may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, values that are no object, and each member given a value its type refuses.
