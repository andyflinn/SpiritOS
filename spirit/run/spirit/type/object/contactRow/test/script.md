# spirit/type/object/contactRow/script.js

The type spirit.type.object.contactRow (goal/G49.70, Andy: "i hope that we can find a way where a contact.get returns the same type of objects as the search does", "I want NO duplicate types, i'd rather have row-types with optional members"): one row of spirit.contact.search, key and label, and the answer of spirit.contact.get, key, the person and the relay when it is one.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `key` "spirit/type/string/IDNew/script.js"; `label` "spirit/type/string/json/script.js?"; `person` "spirit/type/object/person/script.js?"; `relay` "spirit/type/object/relayRow/script.js?".
- A value missing any of key is refused.
- label, person, relay may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, values that are no object, and each member given a value its type refuses.
