# spirit/app/agent/element/probabilitySlider/script.js — its own test

The probability slider (goal/G49.51, box v15, point 9): *"useProbability is edited in the model row's editor with a new element,
spirit/element/probability/slider: a horizontal slider that reaches exactly 0 and 1 and shows its number beside it. It can be
configured with an optional string for 0 and one for 1, shown in place of the number at that end; the model row gives \"never\"
and \"always\"."* Test 8: *"The slider on its own: with no strings given, the ends show 0 and 1; with strings given, the ends
show them; between, the number; the left end is exactly 0."* Asked of a real browser, on a scratch node's page.

- It is one range input from 0 to 1, wider than it is tall, its steps letting it stand exactly on 0 and on 1.
- Its number stands beside it, on the same line.
- Between the ends, the number is shown, with strings given or not.
- With no strings given, the left end shows 0 and the right end 1.
- With strings given, the left end shows the first in place of 0, the right end the second in place of 1; a string given for one end
  only leaves the other end its number.
- Moved to the left end it is exactly 0 and shows its string; moved off, it shows the number; at the right end it is exactly 1.

## What the box does not name, assumed in the test's one `ASSUMED` block

The call and its options: `create(container, { value, never, always })` on `spirit.element.probability.slider`, after the
shell's element shape (goal/G41.19, box v26). To be settled with the build.

## What its test must try to break

A slider that rounds a value near 0 to something else; the number shown at an end that has a string; a string used for the
other end; a slider that does not follow its own movement.
