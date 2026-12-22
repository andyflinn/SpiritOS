# spirit/type/object/scriptFile/test/script.js

The test of `spirit/type/object/scriptFile/script.js`, a script file as the classifier loaded it: `name`, `hash` (sha256 of the file's bytes) and `size` in bytes, the argument of `exposed.set` (goal/G49.60). It is not the shape of `fact.scriptFile` in a `test/script.json`, which holds no hash (goal/G49.75).

- It loads, and a script file with its three members passes.
- A missing member, a wrong type, a name it does not hold, and what is no object are refused.
