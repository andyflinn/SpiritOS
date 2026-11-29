# pushOrigin: Push Origin, for agents

Pushes the commits of the clone it stands in to origin through spirit/git/push, trying again if someone pushed meanwhile.

- Its id is spirit.app.pushOrigin, its folder spirit/app/pushOrigin.
- It is a cgi app: the node starts its script once per call of its verbs, while the app is switched on.
- Switched on and off on the node, by app.active.

## Its verbs

- `run`: Pushes the commits of the clone this app stands in to origin, through spirit/git/push. Its file: `run.json`.

Its interface, script.js, declares each verb's arguments; each <verb>.json describes it and lists them the same.

## For agents

An agent reads this file and the verb files with fs.load, by their path. Which verbs an agent may call is the agent app's gate, not this file's (goal/G47.4).
