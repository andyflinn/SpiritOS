# spirit/element/slider/script.js — its own test

The generic slider (goal/G49.51, box v18, point 12): *"a new generic element, spirit/element/slider: a horizontal slider taking a
lowest and a highest value, a step, a default, and an optional gradient of two colours along its range, the number shown beside it,
and a reset to the default. The default is a number or none; none shows a text given with it in place of the number."* Test 13:
*"The generic slider on its own: its ends are exactly the lowest and the highest given; it opens on its default, a number or none
showing its text; reset returns it to the default; with a gradient the track runs from the first colour to the second, with none it
has no gradient."* Asked of a real browser, on a scratch node's page.

- It is one range input from the lowest to the highest given, with the step given, wider than it is tall; its ends are exactly the
  two given, whatever they are (0 to 2, 10 to 50).
- Its number stands beside it, on the same line.
- It opens on its default: a number, the slider on it and the number shown; or none, the text given with it shown and no number.
- Moved and left, it shows the number moved to and no longer the text.
- Reset returns it to its default: to none, showing the text again; to a number, that number.
- With a gradient of two colours the track runs from the first to the second (tried both ways round); with none given it has none.
<<<<<<< Updated upstream
- With named stops the first stands at the left end of the track, the last at the right end, the others evenly between, and each boundary lies halfway between two stops (Andy, goal/G49.70: *"the lowest snap position must be left most"*, *"the highest snap postion must be right most"*, *"the snap-boundaries must be in the middle between the positions the slider snaps to"*): judged for two, three, four and six stops, every stop's place and every boundary, as fractions of the input's own lowest and highest.
=======
- With named stops (Andy, goal/G49.70: *"the snap-position is not the snap-boundary"*, *"with any number of values: the lowest snap position must be left most, the highest snap postion must be right most"*, *"the snap-boundaries must be in the middle between the positions the slider snaps to"*): stop k of n stands at k/(n-1) of the track, the first at the left end and the last at the right end, the knob on its stop once left, and each boundary halfway between two stops. Judged for two, three, four and six names, as fractions of the input's own min and max, so it holds whatever track the slider draws.
>>>>>>> Stashed changes

## What the box does not name, assumed in the test's one `ASSUMED` block

The call and its options, `create(container, { lowest, highest, step, value, default, noneText, gradient })` on
`spirit.element.slider`, a default of none being `null`; and the reset, a button of the container whose text, title or aria-label
says "reset". To be settled with the build.

## What its test must try to break

A slider that rounds a value off its ends; a number shown while the default is none; a reset that does not go back; a gradient
drawn the wrong way round or drawn when none was given.
