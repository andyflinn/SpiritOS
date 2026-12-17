# spirit/type/string/effortName/script.js

The type spirit.type.string.effortName: the name of a thinking effort, letters a to z, a small one first, camel case allowed, 1 to 32 of them (goal/G49.70; Andy agreed: the type checks the shape, the provider checks the list). Its test: `./script.js`.

## What it is

The door's check of `thinking.effort` (spirit/type/object/thinking). It holds no list: each provider keeps its own in its `effort.json` (the OpenAI proxy off and on, the Anthropic plugin off, low, medium, high, extraHigh and max) and refuses a name not in it. A word, a to z only, refused extraHigh.

## What its test judges

It exists and loads; isValid answers true for every provider's effort names; for 32 letters, and throws for 33; it throws for a capital first, for a digit, a space, a dot, an underscore or a dash, for '', a letter outside a to z, a number and null; its default value, off, is itself an effort name.
