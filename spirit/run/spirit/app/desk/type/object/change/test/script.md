# spirit/app/desk/type/object/change/script.js

The type spirit.app.desk.type.object.change (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): an answer naming the change a desk write made: the change number. It is the reply of `app/desk/chat.add.json`, `app/desk/chat.reply.json`, `app/desk/check.add.json`, `app/desk/check.set.json`, `app/desk/item.delete.json`, `app/desk/item.rename.json`, `app/desk/item.status.json`, `app/desk/press.abandon.json`, `app/desk/press.bring.back.json`, `app/desk/press.close.json`, `app/desk/press.design.complete.json`, `app/desk/press.done.json`, `app/desk/press.end.design.json`, `app/desk/press.go.all.json`, `app/desk/press.go.json`, `app/desk/press.make.current.json`, `app/desk/press.reopen.json`, `app/desk/press.start.design.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `change` "spirit/type/number/integer/script.js".
- A value missing any of change is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
