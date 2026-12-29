# spirit/search/string/script.js — its own test

How likely two strings mean the same thing, as a number from 0 to 1 (the first of the probabilit* modules), weighing
proximity and case, and matching the shorter token first. Pure: two strings in, one number out.

- The basics: not a string, 0.0; exactly equal, 1.0; empty against non-empty, 0; A and B swapped give the same answer,
  whichever one is the search string; always 0 to 1; no letter shared, 0.
- How good a match is: starts with beats found somewhere, found whole beats only some words found, closer lengths
  higher; no wildcards (`*` and `?` are characters); accents fold both ways.
- Everything is a match, 0 is only the lowest place: strings with a letter in common rank above it in any order of the
  letters (ab and ba too); for "ouse" house, mouse, blouse rank above couch, sofa, dog; for "fucking" fuking above
  fawking; "FuCkIng" almost an exact match.
- Words side by side beat them far apart, the order typed beats swapped, and distance weighs more than
  order (labels of the same length, so only those two signals differ).
- Case counts by a hair, 0.000001 per character whose case differs, and nothing more.
- A typed word longer than the label's word still counts by the part they share; a whole word beats a part.
- In a page alike: at `spirit.required.spirit.search.string`, leaking no name.

## What its test must try to break

The empty string scoring as a prefix of everything; a weight change that lets order outweigh
distance; a case penalty that moves more than the order of near-equal matches; accents no longer folded; a longer typed
word scoring nothing against a shorter one.
