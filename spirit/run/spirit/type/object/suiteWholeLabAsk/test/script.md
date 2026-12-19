# spirit/type/object/suiteWholeLabAsk/script.js

The request type of spirit.app.testicle.suite.whole.lab (goal/G49.75): what that verb asks for, as one type.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its one member: `suite` "spirit/type/string/fileSelect/script.js", the suite asking for the whole lab; a script would be redundant, the whole lab being the suite's.
- A value without suite, one with a member it does not name, and what is no object are refused.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its member, its default, a suite alone, the member left out, a member it does not name, values that are no object, and a suite its type refuses.
