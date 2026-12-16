# spirit/type/object/fstat/script.js

The type spirit.type.object.fstat (goal/G49.70): the answer of spirit.fs.stat, a file's size in bytes, when it was last changed and when it was created. A missing or unserved file answers the empty value, so every member is optional.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `size` "spirit/type/number/integer/script.js?"; `changed` "spirit/type/number/UTC/script.js?"; `created` "spirit/type/number/UTC/script.js?".
- size, changed, created may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, values that are no object, and each member given a value its type refuses.
