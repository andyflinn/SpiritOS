# spirit/type/object/doc/test/script.js

The test of `spirit/type/object/doc/script.js`, the doc type, the `spec` root of a `test/script.json` (goal/G49.60, issue 15): `{ title, paragraph, detail: [ doc ] }`, recursive.

- It loads; a doc with a title and a paragraph passes, with or without `detail`, and docs nested five levels deep pass.
- A wrong member deep in `detail` refuses the whole doc, so the recursion is real.
- A missing title or paragraph, a member the type does not hold, a `detail` that is no list, and what is no object are refused.
- Assumed, to be confirmed in the box: `detail` is optional; title and paragraph are required.
