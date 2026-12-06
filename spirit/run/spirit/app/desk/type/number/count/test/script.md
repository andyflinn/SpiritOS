# spirit/app/desk/type/number/count/script.js

The type spirit.type.number.count: a count: a whole number of at least 0, such as milliseconds or tokens. (goal/G49.51). Its test: `./script.js`.

## What it is

An object of static functions; what every type file holds and keeps (defaultValue, isValid, ruleDescription) is judged by
`spirit/testicle/test/any/typeRules/script.js`.

## What its test judges

It exists and loads; isValid answers true for 0, 1, 1200; isValid throws an error for -1, 1.5, "3", NaN, null.
