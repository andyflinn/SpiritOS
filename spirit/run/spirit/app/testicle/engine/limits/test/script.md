# The engine's limits on a suite run

goal/G49.75. Andy, 2026-12-22: *"no more than 5 seconds for the first result of a suite"*, *"at least one test completed every second. if this fails, the tests SUCK."*

- `firstResultMs()`: a suite run is killed, red as hung, when it has no result 5 s after it started.
- `betweenResultsMs()`: after each result, the next must come within 1 s, or the run is killed, red as hung. This holds for every run: a single suite, a batch over many scripts, a whole-tree run, a run granted the whole lab and a classification run. There is no exception.
- A classification run has no limit of its own; the module hands out these two and nothing else (Andy, 2026-12-22: *"I SAID: ASSERT MAXIMUM 5 SECONDS TO FIRST RESULT!!!"*, on the 5 minutes bdae9e473 had given it).
- In debug, the nested testicle the engine's own suite starts, the limits are the same: no exception (Andy, 2026-12-22: *"WHEN I SAY ASSERT, I MEAN ASSERT"*).
- `clock(expired)` is the clock the engine runs every run on: `start()` gives the run 5 s for its first result, `result()` gives it 1 s for the next, `stop()` ends it; when a window passes, `expired` is called once and the engine kills the run, red as hung. Checked on a simulated clock: killed at 5 s with no result and not at 4,999 ms; killed 1 s after a result and not at 999 ms; a run with a result every 900 ms for a minute never killed, then killed 1 s after its results stop; a stopped clock kills nothing; a killed run is killed once.
