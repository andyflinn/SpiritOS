# spirit/type/object/scriptJson/test/script.js

The test of `spirit/type/object/scriptJson/script.js`, the whole `test/script.json` (goal/G49.60, issue 15): three roots, `spec` (the doc type), `fact` (scriptFact) and `cognitive` (the cognitive type).

- It loads; a file with all three roots passes; a file with one root, an empty file and the default value pass, because the record step, the gaps job and the author each write their root alone.
- A bad spec, a bad fact and a bad cognitive inside the file are each refused, so each root is judged by its own type.
- A root the file does not hold and what is no object are refused.
- Assumed, to be confirmed in the box: every root is optional.
