# spirit/type/string/wordSelect/script.js

The type spirit.type.string.wordSelect: a word that may be left empty: "" for none, else a label as spirit.type.string.word takes (goal/G49.45: spirit.verb's which) (goal/G48.4; Andy: "<type>Select.js FIRST checks for "", and returns true if the value is "", it otherwise it lets <type>.js handle the check"). Its test: `./script.js`.

## What it is

An object of static functions; what every type file holds and keeps (defaultValue, isValid, ruleDescription), and what
every <type>Select.js keeps beside its sibling, is judged by `spirit/testicle/test/any/typeRules/script.js`.

## What its test judges

It exists and loads; isValid answers true for "", "get", "item.files.add", "a".repeat(32); isValid throws an error for "a".repeat(33), "two words", 5, null.
