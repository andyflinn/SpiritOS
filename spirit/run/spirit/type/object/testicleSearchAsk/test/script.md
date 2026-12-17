# spirit/type/object/testicleSearchAsk/script.js

The request type of spirit.app.testicle.testicle.search (goal/G49.70, Andy: *"EVERY REQUEST FORMAT IS IDENTIFIED BY A spirit type"*, and no redundant types): what that verb asks for, as one type.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `script` "spirit/type/string/fileSelect/script.js?"; `suite` "spirit/type/string/fileSelect/script.js?"; `test` "spirit/type/string/description/script.js?"; `result` "spirit/type/string/testResult/script.js?"; `text` "spirit/type/string/descriptionSelect/script.js?"; `due` "spirit/type/boolean/script.js?".
- script, suite, test, result, text, due may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, the optional members left out, a member it does not name, values that are no object, and each member that some value breaks given such a value.
