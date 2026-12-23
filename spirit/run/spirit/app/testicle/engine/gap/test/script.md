# The engine's use of the clock: a late result, a silent run

goal/G49.75. The module is `../script.js`, its test `./script.js`. The clock itself, its 5 s and 1 s, is engine/limits' and checked in its suite; this module is how the engine runs a suite on it. Andy, 2026-12-23, goal/G49.75 Q28: *"yes"* to *"a check past 1 s goes red alone and the suite runs on, stopping only a suite silent for 5 s"*; Q52: *"yes"* to checking the engine's rules directly on a fake clock.

- `arm(j, ms, kill)`: the run `j` gets its clock once. Armed with the first-result limit it starts the clock: 5 s for a first result. Armed with the between-results limit it is a result: it answers whether that result came in time, and the run gets 5 s more.
- When 5 s pass with no result the run is marked timed out and `kill(j)` is called, once.
- `written(verified, inTime, late)`: what is stored for a result: green only when it passed, came in time and is not a late answer of a killed run. A result past its 1 s is red alone; the run is not killed for it.
- `reasonOf(j)`: a run that ended without its verdict is `hung` when its clock killed it, `crashed` otherwise.
