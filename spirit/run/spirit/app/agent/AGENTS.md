# agent: Agent, for agents

The agent app: its tables of models, personas and jobs, kept by its server in agent.db, the face that edits them, and a chat with a persona. Its providers are the node's, spirit.provider; it calls models through spirit.api.openaiChat.

- Its id is spirit.app.agent, its folder spirit/app/agent.
- It is a face, its tile in the shell; a server the node runs while the app is on.
- Switched on and off on the node, by app.active.

## Its verbs

- `persona.add`, `persona.set`, `persona.delete`, `persona.get`, `persona.search`: the persona table, one verb per action (goal/G49.50).
- `model.add`, `model.set`, `model.delete`, `model.get`, `model.search`: the model table.
- `model.fill`: fills the model list from the providers.
- `job.add`, `job.set`, `job.delete`, `job.get`, `job.search`: the job table.
- `job.run`: a job sent to a model the run picks by useProbability, the wrapped reply {head, reply} going to a callback (goal/G49.49, G49.51).

Each verb's file is `<verb>.json`.
- `subscribe`: The caller's key subscribes to the agent's rows, sent to its branch of that name (its listener) from its position. Its file: `subscribe.json`.
- `unsubscribe`: The caller's key stops being sent the agent's rows. Its file: `unsubscribe.json`.

Its interface, script.js, declares each verb's arguments; each <verb>.json describes it and lists them the same.

## For agents

An agent reads this file and the verb files with fs.load, by their path. Which verbs an agent may call is the agent app's gate, not this file's (goal/G47.4).
