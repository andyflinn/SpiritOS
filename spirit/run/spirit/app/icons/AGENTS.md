# icons: Icons, for agents

The icon set, one table of glyphs, and the face that edits it.

- Its id is spirit.app.icons, its folder spirit/app/icons.
- It is a face, its tile in the shell.
- Switched on and off on the node, by app.active.

## Its verbs

- `icon.search`, `icon.get`, `icon.add`, `icon.set`, `icon.delete`: the icon set, one verb per action (goal/G49.50). Each verb's file is `<verb>.json`.

Its interface, script.js, declares each verb's arguments; each <verb>.json describes it and lists them the same.

## For agents

An agent reads this file and the verb files with fs.load, by their path. Which verbs an agent may call is the agent app's gate, not this file's (goal/G47.4).
