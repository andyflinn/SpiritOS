# spirit/testicle/test/any/mergeRules/test/script.js

The test of `spirit/testicle/test/any/mergeRules/script.js`, the rule that a committed `test/script.json` is merged by the `theirs` driver (goal/G49.60, issue 14, Andy: *"merge=theirs for test/script.json"*).

- The rule is a module: `appliesTo`, resource none, own false, `forbids`, `checks`.
- Planted git trees: with a committed `test/script.json` and the line `**/test/script.json merge=theirs` in `.gitattributes` the rule holds; a line naming another merge, or no `.gitattributes`, is red; with no committed `test/script.json` there is nothing to merge and the rule holds.
- The merge itself: a repository holding the real `.gitattributes` of this repository, with the `theirs` driver (`cp %B %A`) set in its own config, merges branch b into a where both edited the same `test/script.json`; the file ends as b had it. This is the red that fails when the merge breaks and not only the line.
- The driver is git configuration outside the repository, so the test sets it itself; the sync `git` starts here are timed (the process rule's line for sync starts is not yet confirmed).
