# spirit/testicle/loadedBy/script.js

The files a process started on given scripts loads, for a test that copies only those into a tree of its own.

## Requirements

- `loadedBy(roots)` answers, from the run folder, each root, what it requires (a plain require of a spirit path, or spirit.requireScript), the spirit object's `<verb>.json` files (spirit/*.json), and the type rules a `<verb>.json` or a type rule names, followed the same way; vendored code left out.
- A process that calls an app's verbs names their `<verb>.json` files among its roots.

## Its test

`./script.js`: the server starter brings spirit.js, the `<verb>.json` card.json and the type rule it names, and nothing of a test folder.
