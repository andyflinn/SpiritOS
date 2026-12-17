# spirit/type/object/offerRow/script.js

The type spirit.type.object.offerRow (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): one pairing of an api and a provider. It is the reply of `provider/offer/get.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `id` "spirit/type/string/IDNew/script.js"; `api` "spirit/type/string/fileSelect/script.js"; `provider` "spirit/type/string/IDNew/script.js"; `icon` "spirit/type/string/glyph/script.js"; `label` "spirit/type/string/label/script.js"; `default` "spirit/type/boolean/script.js"; `settings` "spirit/type/object/textMap/script.js".
- A value missing any of id, api, provider, icon, label, default, settings is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
