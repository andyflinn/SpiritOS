# The order of the flagged suites

goal/G49.75. The module is `../script.js`, its test `./script.js`. Testicle's engine takes the next suite to run from it: of the suite rows flagged to run, `ordered(rows)` answers them in the order they run, a new list, the one handed unchanged. The engine's own suite checked this order by running fake suites through a second testicle on a restarted node; Andy, 2026-12-23, Q52: *"yes"* to *"May the testicle engine suite stop restarting the node with a second testicle on fake suites, and check the engine's rules by calling them directly with a fake clock instead?"*

- The general tests run before the own tests: a runner's suite (spirit/testicle/run/<kind>/script.js) before any test/script.js.
- Of the runners, none first, then node, then browser.
- Then a suite holding a red row before a green one.
- Among the same, the quicker first, by the ms of the row's last whole run; a row never timed counts 0.
- Then by suite path, then by script path, so the order is the same on every machine.
- `isGeneral(suite)` and `runnerRank(suite)` are handed out too: the engine groups a general suite's scripts into one batch by them.
