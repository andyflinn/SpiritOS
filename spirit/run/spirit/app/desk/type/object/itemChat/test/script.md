# spirit/app/desk/type/object/itemChat/script.js

The type spirit.app.desk.type.object.itemChat (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): the chat under an item: its lines, and whether more follow. It is the reply of `app/desk/item.chat.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `chat` [{"by":"spirit/type/string/label/script.js","created":"spirit/type/number/UTC/script.js","text":"spirit/type/string/fileContent/script.js","key":"spirit/type/string/IDNewSelect/script.js","to":"spirit/type/string/labelSelect/script.js?","q":"spirit/type/string/label/script.js?"}]; `chatMore` "spirit/type/boolean/script.js".
- A value missing any of chat, chatMore is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
