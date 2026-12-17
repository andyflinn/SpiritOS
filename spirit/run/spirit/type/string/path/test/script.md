# spirit/type/string/path/script.js

The type spirit.type.string.path: a path: it designates a folder and always starts with spirit (the box: "a path ... inside of SpiritOS, must always start with spirit") (goal/G48.4). Its test: `./script.js`.

## What it is

An object of static functions; what every type file holds and keeps (defaultValue, isValid, ruleDescription) is judged by
`spirit/testicle/test/any/typeRules/script.js`.

## What its test judges

A path is a subtype of spirit.type.string.route: the route whose first word is spirit, at most 260 bytes (goal/G49.69, box v41; the old limit of 107 is replaced).

- It exists and loads; isValid answers true for 'spirit', 'spirit.app.desk'; isValid throws an error for 'app.desk', 'spirit/app', '', 'spirit..app', 'spirit.app.', 5, null.
- 260 bytes pass, 261 throw; 108 bytes pass.
- MAX_BYTES is 260 and the description says so.
- Every step is a word: a capital, a digit, a dash, an underscore or 33 letters throws; 32 letters pass.
- A valid route that does not start with spirit throws.
- A path is judged through the route type: when the type refuses every route, the path throws (the type is called at ask time).

- It asks for spirit.type.string.route when it loads, so on a page it is there before a check (goal/G49.70: asked only inside the check, a page got a promise and every check threw).
