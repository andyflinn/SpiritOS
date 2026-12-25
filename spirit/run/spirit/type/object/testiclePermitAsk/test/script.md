# spirit/type/object/testiclePermitAsk/script.js

The request type of spirit.app.testicle.permit (goal/G49.75, the box section "Signed time grants"; goal/G49.70, Andy: *"EVERY REQUEST FORMAT IS IDENTIFIED BY A spirit type"*): what that verb asks for, as one type.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `suite` "spirit/type/string/file/script.js", one suite, never all files; `title` "spirit/type/string/description/script.js".
- A value missing suite or title is refused.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each member left out, a member it does not name, values that are no object, and each member given a value its type refuses.
