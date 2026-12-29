# spirit/type/boolean/script.js

The type spirit.type.boolean: a boolean, true or false and nothing else (goal/G48.4). Its test: `./script.js`.

## What it is

An object of static functions; what every type file holds and keeps (defaultValue, isValid, ruleDescription) is judged by
`spirit/testicle/test/any/typeRules/script.js`.

## What its test judges

It exists and loads; isValid answers true for true, false; isValid throws an
error for 1, 0, 'yes', '', 'true', null, undefined.
