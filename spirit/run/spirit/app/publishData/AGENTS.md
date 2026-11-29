# publishData: Publish Data, for agents

One measurement run per platform, its data in platform/<platform>/ (windows, wsl or ubuntu).

- Its id is spirit.app.publishData, its folder spirit/app/publishData.
- It is a run app: Run starts its script, which ends when its work is done.
- Switched on and off on the node, by app.active.

## Its verbs

It answers no verbs of its own. An agent works with what it shows through the branches its face calls.

## For agents

An agent reads this file and the verb files with fs.load, by their path. Which verbs an agent may call is the agent app's gate, not this file's (goal/G47.4).
