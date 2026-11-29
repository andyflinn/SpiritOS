# testicle: Testicle, for agents

The test app: it keeps the product tree's tests run and their results, in testicle.db.

- Its id is spirit.app.testicle, its folder spirit/app/testicle.
- It is a face, its tile in the shell; a server the node runs while the app is on.
- Switched on and off on the node, by app.active.

## Its verbs

- `busy`: Whether testicle's server is doing any work. Its file: `busy.json`.
- `preferences`: testicle's preferences, got and set by one verb, multiplexed. Its file: `preferences.json`.
- `script.get`: A production script's row in testicle.db's script table. Its file: `script.get.json`.
- `script.classify`: The classifier's verb (spirit/testicle/scriptClassify/script.js). Its file: `script.classify.json`.
- `suite.search`: The suite rows of one production script, a standard table search. Its file: `suite.search.json`.
- `testicle.set`: One test's result, set by itself (no bundling). Its file: `testicle.set.json`.
- `testicle.title`: One test's title changed (goal/G47.4). Its file: `testicle.title.json`.
- `suite.success`: A suite's success or failure for one script. Its file: `suite.success.json`.
- `testicle.search`: The current test rows, one per test, a standard table search. Its file: `testicle.search.json`.
- `red`: testicle.red. Its file: `red.json`.
- `hold`: testicle.hold (goal/G49.7). Its file: `hold.json`.
- `run`: Put one suite for one production script, both scoped to run://, at the head of testicle's queue, and stop the run going unless it is that one (its results untouched, its rows left flagged, the next run assembled fresh, as a top-10 fix does). Its file: `run.json`.
- `subscribe`: The caller's key subscribes to testicle's rows, the script and suite rows its server writes, sent to its branch of that name (its listener) from its position. Its file: `subscribe.json`.
- `unsubscribe`: The caller's key stops being sent testicle's rows. Its file: `unsubscribe.json`.

Its interface, api.js, declares each verb's arguments; each <verb>.json describes it and lists them the same.

## For agents

An agent reads this file and the verb files with fs.load, by their path. Which verbs an agent may call is the agent app's gate, not this file's (goal/G47.4).
