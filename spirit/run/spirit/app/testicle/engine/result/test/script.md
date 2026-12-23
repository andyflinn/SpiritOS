# How a result lands on its row

goal/G49.75. The module is `../script.js`, its test `./script.js`. Testicle's engine asks it, for each result a suite reports, whether the result goes on the current row of its title or starts a new one, and which time the row keeps. The engine's own suite checked this by running fake suites through a second testicle on a restarted node; Andy, 2026-12-23, Q52: *"yes"* to checking the engine's rules by calling them directly.

`landing(was, now)`: `was` is the current row of the title (or null), `now` the result: `verified`, `scriptHash`, `suiteHash`, `testHash`, `runMs`. It answers `{ same, ms }`.

- `same` is true when the result has the outcome of the current row, red after red or green after green: the engine updates that row, with the severity just sent, so a red reported again at a lower severity holds the lower one. Otherwise, or with no current row, a new row starts, and a red flipping to green holds the green's severity.
- `ms`, the time the row keeps: a green sent with a time keeps the best of its own and the row's, while the script, the suite and the test's own code are those the row was judged on; a red keeps its own time; a green after a red starts the best time again from its own; a changed script, suite or test body starts it again too. A result sent with no time keeps the row's, or 0 with no row.
