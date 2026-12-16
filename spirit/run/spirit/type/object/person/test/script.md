# spirit/type/object/person/script.js

The type spirit.type.object.person (goal/G49.70): one contact as spirit.contact.get serves it, held by a contactRow.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `publicKey` "spirit/type/string/IDNew/script.js"; `publicLabel` "spirit/type/string/fileContent/script.js"; `caption` "spirit/type/string/fileContent/script.js"; `myLabel` "spirit/type/string/fileContent/script.js"; `keep` "spirit/type/boolean/script.js"; `mine` "spirit/type/boolean/script.js"; `relay` "spirit/type/boolean/script.js"; `blocked` "spirit/type/boolean/script.js"; `seated` "spirit/type/boolean/script.js"; `faceable` "spirit/type/boolean/script.js"; `present` "spirit/type/boolean/script.js?"; `url` "spirit/type/string/fileContent/script.js"; `bytesHeld` "spirit/type/number/integer/script.js"; `ambiguous` "spirit/type/boolean/script.js?".
- A value missing any of publicKey, publicLabel, caption, myLabel, keep, mine, relay, blocked, seated, faceable, url, bytesHeld is refused.
- present, ambiguous may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, values that are no object, and each member given a value its type refuses.
