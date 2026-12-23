# What a suite started

goal/G49.75. The module is `../script.js`, its test `./script.js`. Testicle's engine judges its check "it starts no node, browser or relay" with it, from the command lines spirit/job/run left in the run's SPIRIT_RUN_PIDS folder. Andy, 2026-12-23: *"WSL, make sure that this is asserted, NO NODE, NO BROWSER and NO RELAY is started by ANY suite except the named exections (relay suite, publishdata)"*; the engine's own suite checked it through a second testicle, now by calling the module (Q52: *"yes"*).

- `startsOf(lines)`: of the command lines, each a list of command and arguments, answers those that start a node or a relay (spirit/path's startsNode: spirit/server/script.js, not as --app or --run) or a browser (an argument --remote-debugging-port). A line that is no list is passed over. An app server's start (`--app`), a plain node -e and anything else are no start.
- `allowed(suite)`: true for a suite under one of `STARTS_ALLOWED` of spirit/testicle/labNodes (the relay suites, publishdata and the lab tool's own suites, the set labRules reads too), false for every other.
