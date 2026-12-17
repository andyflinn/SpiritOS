# spirit/app/desk/type/object/checkAddAsk/script.js

The request type of spirit.app.desk.check.add (goal/G49.70, Andy: *"EVERY REQUEST FORMAT IS IDENTIFIED BY A spirit type"*, and no redundant types): what that verb asks for, as one type.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `id` "spirit/app/desk/type/string/deskId/script.js"; `kind` "spirit/app/desk/type/string/checkKind/script.js"; `words` "spirit/app/desk/type/string/paragraphSelect/script.js"; `test` "spirit/type/string/fileSelect/script.js".
- A value missing any of id, kind, words, test is refused.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, a member it does not name, values that are no object, and each member that some value breaks given such a value.
