# spirit/type/string/IDNewSelect/script.js

The type spirit.type.string.IDNewSelect: a key that may be left empty: "" for none, else a key as spirit.type.string.IDNew takes. Its test: `./script.js`.

## What it is

An object of static functions; what every type file holds and keeps (defaultValue, isValid, ruleDescription), and what
every <type>Select.js keeps beside its sibling, is judged by `spirit/testicle/test/any/typeRules/script.js`.

## What its test judges

It exists and loads; isValid answers true for "", a key made just now; isValid throws an error for "goal/G48", a key cut short, 5, null.
