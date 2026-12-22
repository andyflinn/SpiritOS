# The engine's limits on a suite run

goal/G49.75. Andy, 2026-12-22: *"no more than 5 seconds for the first result of a suite"*, *"at least one test completed every second. if this fails, the tests SUCK."*

- `firstResultMs(debug)`: a suite run is killed, red as hung, when it has no result 5 s after it started.
- `betweenResultsMs(debug)`: after each result, the next must come within 1 s, or the run is killed, red as hung. This holds for every run: a single suite, a batch over many scripts, a whole-tree run, a run granted the whole lab and a classification run. There is no exception.
- A classification run has no limit of its own; the module hands out these two and nothing else (Andy, 2026-12-22: *"I SAID: ASSERT MAXIMUM 5 SECONDS TO FIRST RESULT!!!"*, on the 5 minutes bdae9e473 had given it).
- In debug, the nested testicle the engine's own suite starts, both are 10 s: that suite's fakes take seconds on purpose to show the engine's handling, and its checks of these limits are written against debug's number.
