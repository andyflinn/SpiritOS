# spirit/app/testicle/dependency/script.js — its own test

The dependency branch, the second of the engine's table branches (goal/G49.60, issue 11), the way the exposed branch was.

- `open(db)` makes `dependency (script, requires)` when it is not there and answers `set(script, list)`, `add(script, requires)`, `get(script)`, `dependents(requires)`, `named()` and `gone(name)`; the engine's rows stay readable.
- `set` replaces that script's list and no other's; `add` files one pair, once; `get` and `dependents` answer sorted lists; `named` every name in the table once; `gone` deletes every pair a name is in, as script or as required.
- Which paths count as requires (a `.js` file, not the script itself, not a suite, no `..`) is the verb's judgement and stays in the engine; the branch files what it is given.
- The branch reads no file.
- The names are this test's suggestion.
