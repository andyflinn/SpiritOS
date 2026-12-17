# spirit/type/string/word/script.js

The type spirit.type.string.word: a word, 1 to 32 characters, each from 'a' to 'z' (goal/G49.69, box v41). The same definition holds in `spirit/word/script.js`, which checks a word through this type. Its test: `./script.js`.

## What it is

An object of static functions; what every type file holds and keeps (defaultValue, isValid, ruleDescription) is judged by
`spirit/testicle/test/any/typeRules/script.js`.

## What its test judges

It exists and loads; isValid answers true for 'a', 'z', 'card', the whole alphabet and 'a'.repeat(32); isValid throws an
error for '', 'a'.repeat(33), 'two words', 'a/b', 5, null; for a capital ('Card', 'cardA', 'DEBUG'); for a digit ('lab1', '1',
'v2x'); for a dot, an underscore or a dash ('a.b', 'set_name', 'bring-back'); for a letter outside a to z ('é', 'ß', 'я'); and the default
value of the type is itself a word.
