# pullOrigin: Pull Origin, for agents

Brings the clone it stands in to origin's master, keeping its own changes, and pushes them through spirit/git/push.

- Its id is spirit.app.pullOrigin, its folder spirit/app/pullOrigin.
- It is a cgi app: the node starts its script once per call of its verbs, while the app is switched on.
- Switched on and off on the node, by app.active.

## Its verbs

- `run`: Brings the clone this app stands in to origin's master, its own changes kept and pushed. Its file: `run.json`.

Its interface, script.js, declares each verb's arguments; each <verb>.json describes it and lists them the same.

## For agents

An agent reads this file and the verb files with fs.load, by their path. Which verbs an agent may call is the agent app's gate, not this file's (goal/G47.4).
