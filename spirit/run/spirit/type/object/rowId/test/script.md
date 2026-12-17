# spirit/type/object/rowId/script.js

The type spirit.type.object.rowId (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): an answer naming the row a write touched: its id. It is the reply of `app/agent/model.add.json`, `app/agent/model.delete.json`, `app/agent/model.set.json`, `app/agent/persona.add.json`, `app/agent/persona.delete.json`, `app/agent/persona.set.json`, `provider/add.json`, `provider/delete.json`, `provider/offer/add.json`, `provider/offer/delete.json`, `provider/offer/set.json`, `provider/set.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `id` "spirit/type/string/IDNew/script.js".
- A value missing any of id is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
