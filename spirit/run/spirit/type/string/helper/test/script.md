# spirit.type.string.helper

Andy, goal/G49.60: *"spirit.type.string.helper: like a spirit path/route but allows camelCase (also allows upperCase letters)"*, *"a function is allowed digits"*, *"we have used camel case for a long while now to bypass spirit-namespace occupancy, this would be nothing new, we just codify it"*. It types the entries of `exposed.set` and `exposed.get`: the exact spirit path of a member, such as `spirit.element.rowForm.create`.

- A string of steps joined by dots, at most 260 bytes, like a route; the first step is not demanded to be spirit.
- A step starts with a letter, then letters of either case. A capital is allowed in every step. A digit is allowed after the first letter of the last step only, the leaf of a function (Andy: *"plus numbers in the leaf segments for functions"*); a folder step before it holds no digit.
- Not valid: empty, a leading, trailing or doubled dot, a step that starts with a digit, a dash, a step starting with an underscore, a curly brace, a space, a slash, an accented letter, anything that is not a string.
- It is its own type: the route and path types still refuse a capital and a digit.
- Not settled and not pinned: the length of one step.

What would pass it wrongly: a type that accepts every string; one that is the route type with capitals only; one that keeps the 32-letter word limit per step with no word to say so.

## Underscores (goal/G49.75)

Andy, 2026-12-19, on upper-case constants like MIME_TYPES: *"that naming style seems perfectly fine to me"*. A step may hold underscores after its first letter, so a script's constants are filed with its other names.
