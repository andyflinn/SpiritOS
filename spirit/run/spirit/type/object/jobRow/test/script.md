# spirit/type/object/jobRow/script.js

The type spirit.type.object.jobRow (goal/G49.70, Andy: "I want NO duplicate types, i'd rather have row-types with optional members"): one row of spirit.job.search, key and label, and the answer of spirit.job.get, key and the job. label and job are each optional, so one type serves both.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `key` "spirit/type/string/path/script.js"; `label` "spirit/type/string/description/script.js?"; `job` "spirit/type/object/job/script.js?".
- A value missing any of key is refused.
- label, job may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, values that are no object, and each member given a value its type refuses.
