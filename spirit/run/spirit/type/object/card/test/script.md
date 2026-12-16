# spirit/type/object/card/script.js

The type spirit.type.object.card (goal/G49.70, Andy: "MUST be defined - spirit.type.object.card", "I want NO duplicate types, i'd rather have row-types with optional members"): the answer of spirit.card, the whole card, and of spirit.set.name and spirit.set.description, the one member each changed. So every member is optional.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `name` "spirit/type/string/labelSelect/script.js?"; `description` "spirit/type/string/descriptionSelect/script.js?"; `publicKey` "spirit/type/string/IDNew/script.js?"; `descriptionMax` "spirit/type/number/integer/script.js?".
- name, description, publicKey, descriptionMax may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, values that are no object, and each member given a value its type refuses.
