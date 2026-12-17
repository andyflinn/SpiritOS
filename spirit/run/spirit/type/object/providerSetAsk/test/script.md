# spirit/type/object/providerSetAsk/script.js

The request type of spirit.provider.set (goal/G49.70, Andy: *"EVERY REQUEST FORMAT IS IDENTIFIED BY A spirit type"*, and no redundant types): what that verb asks for, as one type.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `id` "spirit/type/string/IDNew/script.js"; `icon` "spirit/type/string/glyph/script.js?"; `label` "spirit/type/string/label/script.js?"; `url` "spirit/type/string/URL/script.js?"; `plugin` "spirit/type/string/wordSelect/script.js?"; `secrets` "spirit/type/object/textMap/script.js?"; `refuseMultipleRequests` "spirit/type/boolean/script.js?".
- A value missing any of id is refused.
- icon, label, url, plugin, secrets, refuseMultipleRequests may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, the optional members left out, a member it does not name, values that are no object, and each member that some value breaks given such a value.
