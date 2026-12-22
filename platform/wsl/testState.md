# Test state: wsl

## The files with the most severe reds

A red is a check that failed. Each row is one file: how many reds it has, and its most severe one. Severity is from 0 to 1, how much the check matters.

| | File | Reds | Highest severity | Its most severe red | Checked |
|---|---|---|---|---|---|
| ❌ | `spirit/testicle/run/none/script.js` | 2 | 0.60 | `spirit/testicle/run/none/script.js` every path a document names stands in the repository | Tuesday, December 22, 2026, 14:16 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 1 | 0.50 | `spirit/app/testicle/element/test/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Tuesday, December 22, 2026, 13:39 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 1 | 0.50 | `spirit/app/testicle/lab/test/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Tuesday, December 22, 2026, 12:23 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 1 | 0.50 | `spirit/testicle/test/app/browser/mountRules/test/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Tuesday, December 22, 2026, 12:23 UTC |
| ❌ | `spirit/testicle/run/node/script.js` | 2 | 0.40 | `spirit/testicle/run/node/script.js` every search was judged: none refused, none without a row on the node | Tuesday, December 22, 2026, 14:21 UTC |
| ❌ | `spirit/testicle/headLessChrome/script.js` | 1 | 0.40 | `spirit/testicle/headLessChrome/test/script.js` a git lock left in every free personal node's repo: lab still hands one out, its lock gone; held nodes are not touched | Tuesday, December 22, 2026, 12:23 UTC |

**Written Tuesday, December 22, 2026, 14:24 UTC on andy-wsl by publishdata at `137de2118`, from this node's testicle database; no suite was re-run.**

23060 tests, 23052 green, 8 red.

## Cognitive

A model's gaps in the documentation, not failing tests; they are not counted above.

none

## Red

Every other red, one row each, the most severe first. The ones in the table above are not listed again.

| | File | Severity | Red | Checked |
|---|---|---|---|---|
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Tuesday, December 22, 2026, 14:16 UTC |
| ❌ | `spirit/testicle/run/node/script.js` | 0.20 | `spirit/testicle/run/node/script.js` the node its runner hands it is up, its search apps on and its rows planted | Tuesday, December 22, 2026, 14:21 UTC |
