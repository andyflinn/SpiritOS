# judgedHash

goal/G49.65, box v17, *"ONE MAKER OF THE HASH: a function judgedHash(script) ... the sha256 of the WHOLE script file, of its test/script.js and of its test/script.md, in that order, joined in one more sha256 ... The job calls it to write the hash, and cognitiveRules calls the same function to compare; nobody else holds the recipe."* Its test is `./script.js`; the module is `../script.js`.

## Requirements

- It hands out `judgedHash(script, run)`: the sha256, 64 hex characters, of the script file, its `test/script.js` and its `test/script.md`, each whole, in that order, joined in one more sha256. `run` is the run folder; none handed is the real run.
- A change of any one of the three texts, a comment included, changes the hash; the same three texts give the same hash; the order counts.

## What its test must try to break

A hash made of the stripped script, of two of the three files, or of the files in another order; a hash that is not stable; a planted run that is ignored.
