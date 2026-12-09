# The date verb rules module

goal/G49.59, box v21, *"(1) every verb field that holds a time has the type spirit.type.number.UTC"*. Its test is `./script.js`; the module is `../script.js`.

## Requirements

- It hands out `{ appliesTo, resource, options... }`: resource `none`, own `false`.
- On a planted run, a verb file whose field `at` (or `modifiedAt`, `mtimeMs`, `since`...) is typed spirit/type/number/UTC keeps *"every verb field that holds a time has the type spirit.type.number.UTC"*; one whose time field is any other type is red on it; a field that names a length of time (`timeoutMs`) is no time and is left out.

## What its test must try to break

A time field with another number type; a duration taken for a moment.
