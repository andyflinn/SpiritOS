# spirit/app/agent/type/string/modelOp/script.js

An options type (goal/G48.4): an operation on the model verb, `add`, `set`, `delete`, `get`, `search` and `fill`
(goal/G49.48, box v7). Its test: `./script.js`; what every type file keeps, `spirit/testicle/test/any/typeRules/script.js`.

## What its test judges

It exists and loads; its `OPTIONS` a list of distinct non-empty strings, those six; `isValid` true for each; an error for
a string that is none of them, an empty one and a choice in other case; an error for 5, true and a list.
