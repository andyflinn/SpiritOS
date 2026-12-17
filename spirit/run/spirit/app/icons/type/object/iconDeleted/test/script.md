# spirit/app/icons/type/object/iconDeleted/script.js

The type spirit.app.icons.type.object.iconDeleted (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): an icon removal: whether it was removed, and its glyph. It is the reply of `app/icons/icon.delete.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `deleted` "spirit/type/boolean/script.js"; `glyph` "spirit/type/string/glyph/script.js?".
- A value missing any of deleted is refused.
- glyph may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
