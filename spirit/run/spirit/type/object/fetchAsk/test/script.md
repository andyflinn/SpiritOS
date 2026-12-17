# spirit/type/object/fetchAsk/script.js

The request type of spirit.net.fetch (goal/G49.70, Andy: *"EVERY REQUEST FORMAT IS IDENTIFIED BY A spirit type"*, and no redundant types): what that verb asks for, as one type.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `url` "spirit/type/string/URL/script.js"; `method` "spirit/type/string/httpMethod/script.js?"; `headers` "spirit/type/object/textMap/script.js?"; `body` "spirit/type/string/fileContent/script.js?"; `timeoutMs` "spirit/type/number/integer/script.js?".
- A value missing any of url is refused.
- method, headers, body, timeoutMs may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, the optional members left out, a member it does not name, values that are no object, and each member that some value breaks given such a value.
