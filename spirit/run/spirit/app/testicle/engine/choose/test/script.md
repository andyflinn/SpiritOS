# Which job runs next

goal/G49.75. The module is `../script.js`, its test `./script.js`. Testicle's engine asks it for the next job each time one ends or work comes in; the engine hands it its state as plain values and functions, so its rules are checked by calling it. The engine's own suite checked them through a second testicle on a restarted node; Andy, 2026-12-23, Q52: *"yes"* to checking the engine's rules directly.

`choose(s)`: `paused` (a publishdata run or a broken run world holds testicle), `interactive` (manual), `runAll` (a Run All under way), `front` (the pressed jobs, first first, which it takes off as it uses them), `classifyReady` (the classifier is there and not waiting), `classifier` (its suite), `owed()` (the scripts owed a class, with their hashes), `usable(script, suite)`, `flagged()` (the suite rows flagged to run, usable ones only), `batchOf(suite)` (a general suite's batch, or null) and `wholeOwed()` (a whole-tree run owed, or null). It answers the job or null.

- Paused, nothing runs: null, the pressed jobs kept.
- In auto, or in manual with a job pressed or a Run All under way, scripts owed a class are classified first, all of them in one classification job, before anything else.
- Then the pressed jobs, in the order pressed: a resumed general run as its batch; a pressed pair still usable; one no longer usable is dropped.
- In manual, with nothing pressed and no Run All, nothing else runs: null.
- Otherwise the first flagged suite in the order of spirit/app/testicle/engine/order runs: a general suite as the batch of its scripts, an own suite for its script. With none flagged, a whole-tree run owed, if any.
