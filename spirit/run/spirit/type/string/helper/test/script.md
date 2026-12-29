# spirit.type.string.helper

A helper name is like a spirit path, but camel case and capital letters are allowed, and a function may hold digits. It types the entries of `exposed.set` and `exposed.get`: the exact spirit path of a member, such as `spirit.element.rowForm.create`.

- A string of steps joined by dots, at most 260 bytes, like a route; the first step is not demanded to be spirit.
- A step starts with a letter, then letters of either case. A capital is allowed in every step. A digit is allowed after the first letter of the last step only, the leaf of a function; a folder step before it holds no digit.
- Not valid: empty, a leading, trailing or doubled dot, a step that starts with a digit, a dash, a step starting with an underscore, a curly brace, a space, a slash, an accented letter, anything that is not a string.
- It is its own type: the route and path types still refuse a capital and a digit.
- Not settled and not pinned: the length of one step.

What would pass it wrongly: a type that accepts every string; one that is the route type with capitals only; one that keeps the 32-letter word limit per step with no word to say so.

## Underscores (goal/G49.75)

Upper-case constants such as MIME_TYPES are allowed: a step may hold underscores after its first letter, so a script's constants are filed with its other names.
