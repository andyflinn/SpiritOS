# Test state: wsl

## The files with the most severe reds

A red is a check that failed. Each row is one file: how many reds it has, and its most severe one. Severity is from 0 to 1, how much the check matters.

| | File | Reds | Highest severity | Its most severe red | Checked |
|---|---|---|---|---|---|
| ❌ | `spirit/testicle/run/none/script.js` | 5 | 0.50 | `spirit/testicle/run/none/script.js` no tracked file mentions backup, in any case, by path or by content (this rule's own three files and the third-party codeMirror  | Friday, December 18, 2026, 05:33 UTC |
| ❌ | `spirit/element/monitor/job/uptime/script.js` | 1 | 0.40 | `spirit/element/monitor/job/uptime/test/script.js` its value is how long the node has run, in its two largest units, from the spirit job's stats | Friday, December 18, 2026, 01:26 UTC |

**Written Friday, December 18, 2026, 05:36 UTC on andy-wsl by publishdata at `611f28485`, from this node's testicle.db; no suite was re-run.**

22545 tests, 22539 green, 6 red.

## Cognitive

A model's gaps in the documentation, not failing tests; they are not counted above.

none

## Red

Every other red, one row each, the most severe first. The ones in the table above are not listed again.

| | File | Severity | Red | Checked |
|---|---|---|---|---|
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Friday, December 18, 2026, 05:33 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every spirit.requireScript of a written path names a file that exists | Friday, December 18, 2026, 05:33 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` no code, test or document names shell/js | Friday, December 18, 2026, 05:33 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` no tracked file names one of the six folders in mixed case, by path or by content | Friday, December 18, 2026, 05:33 UTC |
