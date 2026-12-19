# spirit/app/chat/type/object/lineWritten/script.js

The type spirit.app.chat.type.object.lineWritten (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): a written chat line: its sequence number and how it went. It is the reply of `app/chat/line.write.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `seq` "spirit/type/number/integer/script.js"; `outcome` "spirit/type/string/word/script.js".
- A value missing any of seq, outcome is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.
- `ruleDescription()` answers "a written chat line: its sequence number and how it went".
- `isValid` refuses everything while the spirit object is not loaded, saying so: its members are judged by spirit.checkArgs.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its description, its default, a value holding every member, each required member left out, a member it does not name, what is no object, and each member given a value its type refuses.
