# spirit/app/testicle/runAllResults/script.js — its own test

The results of runAll, the third of the engine's other modules (goal/G49.60, issue 11).

- `open(file)` answers `read()` and `keep(entry)`. `read()` is the list stored in the file, `[]` when the file is not there, not JSON or not a list. `keep(entry)` reads the file again, adds the entry at the end, keeps the last ten (oldest first), writes the list as compact JSON through a temporary file renamed over it, and answers the list; no temporary file stays beside it.
- `entryOf(rows, tests, started, ended)` is the entry of one run: `{suites: {run, red, green}, tests: {run, red, green}, hangs, crashes, ms}`: suites by the outcome of their rows, tests red when `verified` is not 1, hangs and crashes by the rows' `reason` (`hung`, `crashed`), `ms` the time between, never less than 1.
- What stays with the engine: the queue of a runAll (`startRunAll`, `run.all`), knowing the run is the whole run's (`runAllNow`) and reading the rows and tests of it from the suite and testicle branches. The module reads and writes one file and knows no app server, database or engine.
- The names are this test's suggestion; the engine's `RUNALL_FILE`, `RUNALL_KEPT`, `runAllResultsRead` and the entry and the write in `runAllEnds` are what it takes over.
