# spirit/type/object/faceState/script.js

The type spirit.type.object.faceState (goal/G49.70, Andy: no duplicate types): the answer of spirit.relay.face.state (face, loggedIn), face.login and face.logout (loggedIn).

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `loggedIn` "spirit/type/boolean/script.js"; `face` "spirit/type/string/label/script.js?".
- A value missing any of loggedIn is refused.
- face may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, values that are no object, and each member given a value its type refuses.
