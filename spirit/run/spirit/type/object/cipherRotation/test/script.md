# spirit/type/object/cipherRotation/script.js

The type spirit.type.object.cipherRotation (goal/G49.70): the answer of spirit.rotate.cipher, at the new card's counter and relays how many relays it was handed to.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `relays` "spirit/type/number/integer/script.js"; `at` "spirit/type/number/UTC/script.js".
- A value missing any of relays, at is refused.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, values that are no object, and each member given a value its type refuses.
