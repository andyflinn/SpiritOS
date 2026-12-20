# Test state: wsl

## The files with the most severe reds

A red is a check that failed. Each row is one file: how many reds it has, and its most severe one. Severity is from 0 to 1, how much the check matters.

| | File | Reds | Highest severity | Its most severe red | Checked |
|---|---|---|---|---|---|
| ❌ | `spirit/app/testicle/engine/script.js` | 2 | 0.90 | `spirit/app/testicle/engine/test/script.js` in manual the ttl counts only the run in hand: two scripts changed and one suite pressed, no ttl heard above that suite's own ti | Sunday, December 20, 2026, 17:50 UTC |
| ❌ | `spirit/server/app/script.js` | 1 | 0.70 | `spirit/server/app/test/script.js` the cache keeps to the node cap, 16 MB and never below 4 MB, past it rows go | Sunday, December 20, 2026, 17:57 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 2 | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Sunday, December 20, 2026, 18:00 UTC |

**Written Sunday, December 20, 2026, 18:38 UTC on andy-wsl by publishdata at `d7998fa6f`, from this node's testicle database; no suite was re-run.**

22929 tests, 22924 green, 5 red.

## Cognitive

A model's gaps in the documentation, not failing tests; they are not counted above.

none

## Red

Every other red, one row each, the most severe first. The ones in the table above are not listed again.

| | File | Severity | Red | Checked |
|---|---|---|---|---|
| ❌ | `spirit/app/testicle/engine/script.js` | 0.60 | `spirit/app/testicle/engine/test/script.js` -node is handed node and none, never browser; -browser browser and none, never node | Sunday, December 20, 2026, 17:44 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every spirit.requireScript of a written path names a file that exists | Sunday, December 20, 2026, 18:00 UTC |
