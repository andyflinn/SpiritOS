# identifyDocStaleness: Doc staleness, for agents

The first cognitive job (goal/G49.58, made a judgement in goal/G49.65): it judges a script's documentation against its test and its code.

- Its id is spirit.app.cognitive.job.identifyDocStaleness, its folder spirit/app/cognitive/job/identifyDocStaleness.
- It is a cgi app: the node starts its script once per call of its verbs. A one-shot job, its manifest says runArguments true: the app detail draws its element in the Run row.
- For one script (always), or for every script that has a `test/script.md` whose `documentationJudged` is absent or stale (empty), it makes one agent run each, one after the other: the script as @script, its `test/script.js` as @test and its `test/script.md` as @doc, in the prompt of its job file, `cognitive/job/identifyDocStaleness.json`. The model answers text, JSON `{gaps: [{sentence, severity}]}`; the cgi checks it and files `{hash, gaps}` as `documentationJudged` in the script's `test/script.json`, the hash `judgedHash/script.js` makes. The model writes no file.

## Its verbs

- `run`: the script it is given, or all (empty); answers {} at once. Its file: `run.json`.
- `complain`: what the agent's job.run calls back with the answer for one script; it checks the answer and writes the field. Its file: `complain.json`.

Its interface, script.js, declares each verb's arguments; each <verb>.json describes it and lists them the same.

## For agents

An agent reads this file and the verb files with fs.load, by their path. Which verbs an agent may call is the agent app's gate, not this file's (goal/G47.4).
