# spirit/type/object/started/script.js

The type spirit.type.object.started (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): an answer saying whether a run was started. It is the reply of `app/pullorigin/run.json`, `app/pushorigin/run.json`, `app/testicle/job/publishdata/run.json`, `app/testicle/run.all.json`, `app/testicle/run.json`, `job/peerbranchsearch/run.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `started` "spirit/type/boolean/script.js".
- A value missing any of started is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
