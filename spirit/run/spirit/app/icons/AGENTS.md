# icons: Icons, for agents

The icon set, one table of glyphs, and the face that edits it.

- Its id is spirit.app.icons, its folder spirit/app/icons.
- It is a face, its tile in the shell.
- Switched on and off on the node, by app.active.

## Its verbs

- `icon`: The icon set, one table. Its file: `icon.json`.

Its interface, script.js, declares each verb's arguments; each <verb>.json describes it and lists them the same.

## For agents

An agent reads this file and the verb files with fs.load, by their path. Which verbs an agent may call is the agent app's gate, not this file's (goal/G47.4).
