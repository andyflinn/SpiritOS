# spirit/type/object/providerRow/script.js

The type spirit.type.object.providerRow (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): one provider, without its secrets: which secrets are set. It is the reply of `provider/get.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `id` "spirit/type/string/IDNew/script.js"; `icon` "spirit/type/string/glyph/script.js"; `label` "spirit/type/string/label/script.js"; `url` "spirit/type/string/URL/script.js"; `plugin` "spirit/type/string/wordSelect/script.js"; `secretsSet` ["spirit/type/string/word/script.js"]; `unusable` "spirit/type/boolean/script.js"; `refuseMultipleRequests` "spirit/type/boolean/script.js".
- A value missing any of id, icon, label, url, plugin, secretsSet, unusable, refuseMultipleRequests is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
