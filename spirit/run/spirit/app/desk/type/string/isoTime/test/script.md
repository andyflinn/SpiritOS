# spirit/app/desk/type/string/isoTime/script.js

The type spirit.type.string.isoTime: a time as ISO 8601 text, with its zone, such as 2026-12-06T04:00:00.000Z. (goal/G49.51). Its test: `./script.js`.

## What it is

An object of static functions; what every type file holds and keeps (defaultValue, isValid, ruleDescription) is judged by
`spirit/testicle/test/any/typeRules/script.js`.

## What its test judges

It exists and loads; isValid answers true for "2026-12-06T04:00:00.000Z", "2026-12-06T04:00:00+01:00"; isValid throws an error for "yesterday", "2026-12-06", "2026-13-45T04:00:00.000Z", "", 5.
