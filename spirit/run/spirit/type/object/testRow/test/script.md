# spirit/type/object/testRow/script.js

The type spirit.type.object.testRow (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): a row of testicle's test table: its key, its script, suite and test, its result and times. It is the reply of `app/testicle/testicle.result.json`, `app/testicle/testicle.time.limit.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `key` "spirit/type/string/fileContent/script.js"; `id` "spirit/type/number/integer/script.js"; `script` "spirit/type/string/fileContent/script.js"; `suite` "spirit/type/string/fileContent/script.js"; `test` "spirit/type/string/fileContent/script.js"; `current` "spirit/type/boolean/script.js"; `verified` "spirit/type/boolean/script.js"; `tested` "spirit/type/number/integer/script.js"; `judged` "spirit/type/string/fileContent/script.js"; `suiteHash` "spirit/type/string/hex/script.js"; `severity` "spirit/type/number/probability/script.js"; `ms` "spirit/type/number/count/script.js"; `slow` "spirit/type/boolean/script.js", true only on a red that failed on time (goal/G49.75; Andy, 2026-12-24: *"FUCKING ASSERT THE FUCKING NEW FUCKING COLUMN IN THE TESTICLE ROW: slow"*).
- A value missing any of key, id, script, suite, test, current, verified, tested, judged, suiteHash, severity, ms, slow is refused. It has no limitMs (goal/G49.75; Andy, 2026-12-22: *"NO HAND-LIMITS ALLOWED. ASSERT THAT!"*).

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
