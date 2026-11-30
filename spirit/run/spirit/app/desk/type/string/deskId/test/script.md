# spirit/app/desk/type/string/deskId/script.js

The type spirit.app.desk.type.string.deskId: a Desk goal or item: goal/G<goal> or goal/G<goal>.<item> (goal/G48.4; Desk's item ids). Its test: `./script.js`.

## What it is

An object of static functions; what every type file holds and keeps (defaultValue, isValid, ruleDescription), and what
every <type>Select.js keeps beside its sibling, is judged by `spirit/testicle/test/any/typeRules/script.js`.

## What its test judges

It exists and loads; isValid answers true for "goal/G48", "goal/G48.4"; isValid throws an error for "G48.4", "goal/G48.4.1", "goal/g48", "", 5.
