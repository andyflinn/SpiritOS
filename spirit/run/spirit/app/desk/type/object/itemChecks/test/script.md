# spirit/app/desk/type/object/itemChecks/script.js

The type spirit.app.desk.type.object.itemChecks (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): the checks of an item. It is the reply of `app/desk/item.checks.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `checks` [{"number":"spirit/type/string/label/script.js","kind":"spirit/app/desk/type/string/checkKind/script.js","words":"spirit/app/desk/type/string/paragraphSelect/script.js","test":"spirit/type/string/fileSelect/script.js","state":"spirit/app/desk/type/string/checkState/script.js","by":"spirit/type/string/labelSelect/script.js","created":"spirit/type/number/UTC/script.js","made":"spirit/type/string/label/script.js","placedBy":"spirit/type/string/label/script.js?","placedKey":"spirit/type/string/IDNewSelect/script.js?"}]; `checksMore` "spirit/type/boolean/script.js".
- A value missing any of checks, checksMore is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
