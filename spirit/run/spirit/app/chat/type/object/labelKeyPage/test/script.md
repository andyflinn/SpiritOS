# spirit/app/chat/type/object/labelKeyPage/script.js

The type spirit.app.chat.type.object.labelKeyPage (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): a page of a search whose rows are keyed by a label: the rows, and whether more follow. It is the reply of `app/chat/chat.read.json`, `app/chat/chat.search.json`, `app/desk/chat.search.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `items` [{"key":"spirit/type/string/label/script.js","label":"spirit/type/string/json/script.js"}]; `more` "spirit/type/boolean/script.js".
- A value missing any of items, more is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
- It stands in chat's own type folder: only chat's and desk's verbs name it, and a type that non-intrinsic apps alone share has no place in spirit/type/ (goal/G49.36); desk names it at this path.
