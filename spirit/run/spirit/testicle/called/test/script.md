# A runner called inside a test

goal/G49.75. Andy, 2026-12-22: *"WHY THE FUCK WOULD A FUCKING ELEMENT TEST NEED TO START ANY MOTHERFUCKING PROCESS??????"*; *"EVERY TEST USES THE FUCKING PROVIDED NODE AND BROWSER???"*.

`../script.js` lets a suite call a runner's `main(argv, options)` inside itself, on the provided node and browser, and read its verdicts as they come. The suites of the page rules and the mount rules call the browser runner with it; the classifier's suite calls the classifier.

## Requirements

- `recorder(times, noBestMs)` hands out a reporter for the runner: it runs the checks handed to it one at a time, in order, and keeps each verdict with its title, its severity, the script it was handed for (`forScript` or the check's own `script`), green or red, and whether it was cut.
- A check is cut at 1.5 times the time `times` gives its body (keyed as testicle's reporter keys it, the first 32 hex of the body's sha256), or, when it has none, at the limit handed to the recorder for a check with no time, 1 s unless another is handed; a cut check is red.
- `watchStarts(into)` writes down every start asked of the job system, `spirit/job/run/script.js` (run, runSync, runAsync, output), its command and arguments, passes the start on unchanged, and puts the job system back when told. Only the job system starts processes (a general rule asserts it), so a suite counts every process a run asks for, on every platform, with no process listing.
- `called(main, argv, options)` runs `main` with every option handed (`list`, `run`, `testicle`, ...) and the recorder as `test`, waits until its checks are all judged and every `hold` it asked is released, runs its afters, stops watching the starts, and then says it ended. The starts asked while it runs are in `started`.
