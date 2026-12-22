# spirit/type/object/scriptHoldAsk/script.js

The request type of spirit.app.testicle.script.hold (goal/G49.70, goal/G49.75, Andy: *"EVERY REQUEST FORMAT IS IDENTIFIED BY A spirit type"*, and no redundant types): what that verb asks for, as one type.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `script` "spirit/type/string/fileSelect/script.js"; `holder` "spirit/type/string/IDNew/script.js?".
- A value missing script is refused; the hold is on a script, not on one test of it (Andy, goal/G49.75: *"what th testicle server REALLY is supposed to hold is a MOTHERFUCKING SCRIPT! not one stupid testicle row"*).
- holder may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, the optional members left out, a member it does not name, values that are no object, and each member that some value breaks given such a value.
