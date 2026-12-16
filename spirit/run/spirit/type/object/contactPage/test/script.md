# spirit/type/object/contactPage/script.js

The type spirit.type.object.contactPage (goal/G49.70): the answer of spirit.contact.search, a list of contactRow and whether more rows follow.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `items` ["spirit/type/object/contactRow/script.js"]; `more` "spirit/type/boolean/script.js".
- A value missing any of items, more is refused.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, values that are no object, and each member given a value its type refuses.
