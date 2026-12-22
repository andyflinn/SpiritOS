# The engine's limits on a suite run

goal/G49.75. Andy, 2026-12-22: *"no more than 5 seconds for the first result of a suite"*, *"at least one test completed every second. if this fails, the tests SUCK."*

- `firstResultMs(debug)`: a suite run is killed, red as hung, when it has no result 5 s after it started.
- `betweenResultsMs(debug)`: after each result, the next must come within 1 s, or the run is killed, red as hung. This holds for every test run: a single suite, a batch over many scripts, a whole-tree run and a run granted the whole lab. There is no exception among them.
- `classifyMs(debug)`: a classification run is no test suite and keeps the 5 minutes it had as a whole. Held to 5 s on Andy's Windows node right after 6994dc433, every classification of the 658 scripts was killed before its first result and started again, so no suite ran at all.
- In debug, the nested testicle the engine's own suite starts, both are 10 s: that suite's fakes take seconds on purpose to show the engine's handling, and its checks of these limits are written against debug's number.
