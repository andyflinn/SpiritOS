# spirit/type/object/completeAsk/script.js

The request type of spirit.api.openaichat.complete (goal/G49.70, Andy: *"EVERY REQUEST FORMAT IS IDENTIFIED BY A spirit type"*, and no redundant types): what that verb asks for, as one type.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `offer` "spirit/type/string/IDNewSelect/script.js?"; `body` {"model":"spirit/type/string/description/script.js?","stream":"spirit/type/boolean/script.js?","messages":[{"role":"spirit/type/string/word/script.js","content":"spirit/type/string/fileContent/script.js"}],"max_tokens":"spirit/type/number/integer/script.js?","temperature":"spirit/type/number/float/script.js?","thinking":"spirit/type/object/thinking/script.js?","response_format":"spirit/type/object/responseFormat/script.js?"}.
- A value missing any of body is refused.
- offer may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, the optional members left out, a member it does not name, values that are no object, and each member that some value breaks given such a value.
