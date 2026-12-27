# spirit/type/object/jobRunAsk/script.js

The request type of spirit.app.agent.job.run (goal/G49.70, Andy: *"EVERY REQUEST FORMAT IS IDENTIFIED BY A spirit type"*, and no redundant types): what that verb asks for, as one type.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `job` "spirit/type/string/file/script.js"; `values` "spirit/type/object/textMap/script.js"; `files` ["spirit/type/object/agentJobFile/script.js?"]; `timeBudget` "spirit/type/number/count/script.js?"; `replyType` "spirit/type/string/file/script.js", the callback type every run names (Andy, goal/G49.75, 2026-12-25); `callback` {"call":"spirit/type/string/route/script.js","args":"spirit/type/object/textMap/script.js","into":"spirit/type/string/word/script.js"}.
- A value missing any of job, values, replyType, callback is refused.
- files, timeBudget may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, the optional members left out, a member it does not name, values that are no object, and each member that some value breaks given such a value.
