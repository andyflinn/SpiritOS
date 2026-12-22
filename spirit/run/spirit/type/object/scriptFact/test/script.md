# spirit/type/object/scriptFact/test/script.js

The test of `spirit/type/object/scriptFact/script.js`, the `fact` root of a `test/script.json` (goal/G49.60, issue 15): the members the record step writes, typed: `scriptFile`, `reds`, `browser`, `node`, `exposed`, `requires`, `requiredBy`, `testFile`, `tests`, `generalTests`.

- It loads; a fact as `factOf` makes it passes, and so does the default value; empty lists pass.
- Every member missing is refused, one by one; a wrong type of a member is refused; a wrong scriptFile or testFile is refused.
- A test entry (`title`, `green`, `severity` 0 to 1) is judged in `tests` and inside a general test; a general test needs a name, a size and a tests list. scriptFile is a name and a size, testFile a size, and neither holds anything else (Andy, goal/G49.75: *"hashes in script.json go. COMPLETELY"*).
- A member the type does not hold and what is no object are refused.
- Assumed, to be confirmed in the box: every member is required, as `factOf` always gives all of them.
