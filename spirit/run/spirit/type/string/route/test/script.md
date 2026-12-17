# spirit/type/string/route/script.js

The type spirit.type.string.route: a string of words (spirit.type.string.word) separated by the character '.', at most 260 bytes. Its first word is not demanded to be spirit (goal/G49.69, box v41). Its test: `./script.js`.

## What it is

An object of static functions; what every type file holds and keeps (defaultValue, isValid, ruleDescription) is judged by
`spirit/testicle/test/any/typeRules/script.js`. It has MAX_BYTES, 260.

## What its test judges

- It exists and loads; isValid answers true for a route of one or more words, the first word being any word.
- isValid throws an error for an empty string, a leading, trailing or doubled dot, a space, a slash, a colon, a capital, a digit, a dash, an underscore, and anything that is not a string.
- Every step is a word: 32 letters pass, 33 throw.
- 260 bytes pass, 261 throw; 108 bytes pass (the old path limit is not the route limit).
- MAX_BYTES is 260 and the description says so; defaultValue is valid.
- A route is judged through the word type: when the type refuses every word, the route throws (the type is called at ask time).

- It asks for spirit.type.string.word when it loads, so on a page it is there before a check (goal/G49.70: asked only inside the check, a page got a promise and every check threw).
