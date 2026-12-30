# What a suite started

The module is `../script.js`, its test `./script.js`. Testicle's engine judges two checks with it, from the command lines spirit/job/run left in the run's SPIRIT_RUN_PIDS folder. The testicle system holds one headless Chrome, the world's, handed to suites by SPIRIT_CHROME_PORT, so no suite starts a browser. Only the start/stop suite, spirit/testicle/restart, starts nodes and relays. Every other suite is judged by "it starts no node, browser or relay"; the start/stop suite by "it starts no browser". Its rules are checked directly, by calling it.

- `startsOf(lines)`: of the command lines, each a list of command and arguments, answers those that start a node or a relay (spirit/path's startsNode: spirit/server/script.js, not as --app or --run) or a browser (an argument --remote-debugging-port). A line that is no list is passed over. An app server's start (`--app`), a plain node -e and anything else are no start.
- `browsersOf(lines)`: of the command lines, answers those that start a browser (an argument --remote-debugging-port), nodes and relays left out.
- `ALLOWED`: the folders whose suites may start nodes and relays: `spirit/testicle/restart/test/` alone.
- `allowed(suite)`: true for a suite under `ALLOWED`, false for every other: the relay suites, publishdata, the lab tool's own suites, the runners, the general tests and the top suite among them.
