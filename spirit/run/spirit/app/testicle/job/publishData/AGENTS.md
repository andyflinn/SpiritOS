# publishData: Publish Data, for agents

One measurement run per platform, its data in platform/<platform>/ (windows, wsl or ubuntu), committed and pushed.

- Its id is spirit.app.testicle.job.publishData, its folder spirit/app/testicle/job/publishData.
- It is a cgi app: the node starts its script once per call of its verbs, while the app is switched on.
- Switched on and off on the node, by app.active.

## Its verbs

- `run`: One measurement run of this platform: the packet figures, the test state and the Summary's figures into platform/<platform>/, committed and pushed through spirit/git/push. Its file: `run.json`.

Its interface, script.js, declares each verb's arguments; each <verb>.json describes it and lists them the same.

## For agents

An agent reads this file and the verb files with fs.load, by their path. Which verbs an agent may call is the agent app's gate, not this file's (goal/G47.4).
