# backup: Backup, for agents

Copies the node's state, spirit/state/ (every process's state and node.db, never the keys), into <spiritHome>/backups/<node>/spirit/state/, one copy per run.

- Its id is spirit.app.backup, its folder spirit/app/backup.
- It is a cgi app: the node starts its script once per call of its verbs.
- Switched on and off on the node, by app.active.

## Its verbs

- `run`: One copy of the node's state, spirit/state/ (every process's state and node.db, never the keys), into <spiritHome>/backups/<node>/spirit/state/. Its file: `run.json`.

Its interface, script.js, declares each verb's arguments; each <verb>.json describes it and lists them the same.

## For agents

An agent reads this file and the verb files with fs.load, by their path. Which verbs an agent may call is the agent app's gate, not this file's (goal/G47.4).
