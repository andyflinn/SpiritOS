# testicle: Testicle, for agents

The test app: it keeps the product tree's tests run and their results, in testicle.db.

- Its id is spirit.app.testicle, its folder spirit/app/testicle.
- It is a face, its tile in the shell; a server the node runs while the app is on.
- Intrinsic: installed and never removable, off until its user switches it on, by app.active (goal/G49.36).

## Its verbs

- `busy`: Whether testicle's server is doing any work. Its file: `busy.json`.
- `preferences`: testicle's preferences, got and set by one verb, multiplexed. Its file: `preferences.json`.
- `script.get`, `script.set`: testicle's script table: a production script's row; the classifier's flags and what the script requires.
- `suite.search`, `suite.set`: testicle's suite table: the suite rows, result red for the red ones; a suite's success or failure for one script.
- `testicle.search`: testicle's table of tests: the current rows, result red for every failed test, most severe first; a test's history.
- `testicle.result`, `testicle.rename`: one test's result; a title change.
- `script.hold`: a red production script held by the one fixing it, every red of it in any suite (goal/G49.75).
- `run`: Put one suite for one production script, both scoped to run://, at the head of testicle's queue, and stop the run going unless it is that one (its results untouched, its rows left flagged, the next run assembled fresh, as a top-10 fix does). Its file: `run.json`.
- `run.all`: Mark every suite as needing to run and run them all, fastest of last time first, ending the run going. The last ten runs are kept in `runAllResults.json` in testicle's data folder. Its file: `runAll.json`.
- `subscribe`: The caller's key subscribes to testicle's rows, the script and suite rows its server writes, sent to its branch of that name (its listener) from its position. Its file: `subscribe.json`.
- `unsubscribe`: The caller's key stops being sent testicle's rows. Its file: `unsubscribe.json`.

Its interface, script.js, declares each verb's arguments; each <verb>.json describes it and lists them the same. No caller adds or deletes a row: the server writes them from the tree.

## For agents

An agent reads this file and the verb files with fs.load, by their path. Which verbs an agent may call is the agent app's gate, not this file's (goal/G47.4).
