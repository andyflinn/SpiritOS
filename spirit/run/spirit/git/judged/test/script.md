# spirit/git/judged/script.js — its own test

The repository's pre-commit hook (goal/G49.75). Andy: *"WSL, make and assert the existence of a commit hook that makes sure a test has verified a production script as ALL-GREEN, against the hash of the file that is being committed."*

## Requirements

- `spirit/git/hook/`, the folder every node points its clone's `core.hooksPath` at when it starts (`spirit/git/hook/script.js`, `install`), holds `pre-commit`: a shell script git runs before every commit, which starts this script through the server script's `--run`.
- Started, it looks at the commit being made in the repository it is started in. In a clone whose origin is not github.com/andyflinn/SpiritOS (https or ssh), it passes: labs are free, as for the pre-push hook.
- In a clone of SpiritOS, every staged `.js` under `spirit/run`, not vendored, not in a state folder, is judged (Andy, goal/G49.75: *"refusing commit *.js is what i NEED NOW"*). A production script, or a rule under spirit/testicle/test, must have been judged by that clone's own testicle, in its database under the clone's `spirit/run`:
  - no suite of it still owed;
  - at least one current row, and every current row, cognitive jobs' rows left out, judged on the sha256 of the very file being committed, as testicle hashes a script;
  - every one of those rows green.
- A suite, a `.js` straight in a `test` folder, must have been run by that clone's own testicle: no run of it still owed for any script it judges; at least one current row, and every current row it wrote, on every script, judged as the sha256 of the very suite being committed (the row's suiteHash); every one of those rows green.
- A script changed after it was staged is refused: the file judged must be the file committed.
- A refused commit ends with 1 and names each refused script and why: what it owes, the rows judged on other code, or its red rows. Otherwise it ends with 0.
- It hands out `refusals(top)`, the refused scripts of the commit staged in the repository at `top`; `verdict(script, hash, tests, suites)`, why one script is refused, '' when it is not; `suiteVerdict(suite, hash, tests, suites)`, the same for a suite; and `staged(top)`.
- Not covered: `.js` outside `spirit/run` (lab/, platform/), which no testicle judges; and `git commit --no-verify`, which git lets anyone use to skip every hook.

## Its test

`./script.js`: the exports; `pre-commit` in the hook folder, runnable, starting this script; `verdict` passing all green on the hash, refusing no rows, a row on other code, a red row, an owed suite, and not moved by a red cognitive row; `staged` on a scratch repository; `refusals` on a scratch clone of SpiritOS, refusing before its testicle judged, passing after, refusing after a change, and refusing nothing in a clone of another origin; the hook started as a process, refused naming the script, then passing.
