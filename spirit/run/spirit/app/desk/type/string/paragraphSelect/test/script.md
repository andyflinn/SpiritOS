# spirit/app/desk/type/string/paragraphSelect/script.js

The type spirit.app.desk.type.string.paragraphSelect: a paragraph that may be left empty: "" for none, else a paragraph as spirit.type.string.paragraph takes (goal/G48.4; Andy: "<type>Select.js FIRST checks for "", and returns true if the value is "", it otherwise it lets <type>.js handle the check"). Its test: `./script.js`.

## What it is

An object of static functions; what every type file holds and keeps (defaultValue, isValid, ruleDescription), and what
every <type>Select.js keeps beside its sibling, is judged by `spirit/testicle/test/any/typeRules/script.js`.

## What its test judges

It exists and loads; isValid answers true for "", "one line\nand another"; isValid throws an error for "a".repeat(2049), 5, null.
