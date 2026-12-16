# spirit/type/object/contactLink/script.js

The type spirit.type.object.contactLink (goal/G49.70, Andy: no duplicate types): the answer of spirit.contact.add (url, relayKey), spirit.contact.face (url, name, email), spirit.contact.join (url, label) and spirit.contact.leave (url).

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `url` "spirit/type/string/URL/script.js"; `relayKey` "spirit/type/string/IDNew/script.js?"; `name` "spirit/type/string/label/script.js?"; `email` "spirit/type/string/email/script.js?"; `label` "spirit/type/string/labelSelect/script.js?".
- A value missing any of url is refused.
- relayKey, name, email, label may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, values that are no object, and each member given a value its type refuses.
