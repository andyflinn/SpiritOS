# spirit/app/desk/type/object/itemFacts/script.js

The type spirit.app.desk.type.object.itemFacts (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): one item's facts as json, with the box's version and the change. It is the reply of `app/desk/item.get.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `item` "spirit/type/string/json/script.js"; `version` "spirit/type/number/integer/script.js"; `change` "spirit/type/number/integer/script.js".
- A value missing any of item, version, change is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
