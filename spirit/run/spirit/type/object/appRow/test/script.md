# spirit/type/object/appRow/script.js

The type spirit.type.object.appRow (goal/G49.70, Andy: "search variants must supply their row definitions"): one row of spirit.app.search, keyed by the app's path.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `key` "spirit/type/string/path/script.js"; `label` "spirit/type/string/json/script.js".
- A value missing any of key, label is refused.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, values that are no object, and each member given a value its type refuses.
