# agent: Agent, for agents

The agent app: its tables of models, personas and jobs, kept by its server in agent.db, the face that edits them, and a chat with a persona. Its providers are the node's, spirit.provider; it calls models through spirit.api.openaiChat.

- Its id is spirit.app.agent, its folder spirit/app/agent.
- It is a face, its tile in the shell; a server the node runs while the app is on.
- Switched on and off on the node, by app.active.

## Its verbs

- `model`: The agent's model table, one verb (goal/G41.4). Its file: `model.json`.
- `persona`: The agent's persona table, one verb (goal/G41.4). Its file: `persona.json`.
- `job`: The agent's job table, one verb (goal/G41.4), and its op `run`: a job sent to its model, the answer going to a callback (goal/G49.49). Its file: `job.json`.
- `subscribe`: The caller's key subscribes to the agent's rows, sent to its branch of that name (its listener) from its position. Its file: `subscribe.json`.
- `unsubscribe`: The caller's key stops being sent the agent's rows. Its file: `unsubscribe.json`.

Its interface, script.js, declares each verb's arguments; each <verb>.json describes it and lists them the same.

## For agents

An agent reads this file and the verb files with fs.load, by their path. Which verbs an agent may call is the agent app's gate, not this file's (goal/G47.4).
