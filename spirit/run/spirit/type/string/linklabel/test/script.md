# spirit/type/string/linklabel/script.js

The type spirit.type.string.linklabel: the text of a link. It is a spirit.type.string.label that holds no curly brace, so that the first closing brace always ends the tag; everything else is the label (a few words, not empty, nothing invisible, at most 64 bytes) (goal/G49.69, box v41). Its test: `./script.js`.

## What it is

An object of static functions; what every type file holds and keeps (defaultValue, isValid, ruleDescription) is judged by
`spirit/testicle/test/any/typeRules/script.js`. It has MAX_BYTES, 64.

## What its test judges

- It exists and loads; isValid answers true for ordinary labels, a double space, 64 characters, and a colon or semicolon (only the braces are barred).
- isValid throws an error for what a label refuses (empty, blank, 65 characters, invisible or control characters, a non-string) and for a curly brace anywhere, opening or closing.
- The limit is in bytes: 32 two-byte characters pass, 33 throw.
- MAX_BYTES is 64, the description says so and names the brace; defaultValue is valid.
- A link label is judged through the label type: when the type refuses every label, it throws (the type is called at ask time).

- It asks for spirit.type.string.label when it loads, so on a page it is there before a check (goal/G49.70: asked only inside the check, a page got a promise and every check threw).
