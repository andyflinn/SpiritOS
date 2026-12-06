# spirit/app/desk/type/string/replyMode/script.js

The type spirit.app.desk.type.string.replyMode: the mode of a job reply: answered, cut short or not answered. (goal/G49.51). Its test: `./script.js`.

## What it is

An object of static functions; what every type file holds and keeps (defaultValue, isValid, ruleDescription) is judged by
`spirit/testicle/test/any/typeRules/script.js`.

## What its test judges

It exists and loads; isValid answers true for "answered", "cut short", "not answered"; isValid throws an error for "finished", "", 5.
