# spirit/app/testicle/exposed/script.js — its own test

The exposed branch, the first of the engine's five table branches (goal/G49.60, issue 11).

- `open(db)` makes the table `exposed (script, hash, entry)` when it is not there and answers `set(script, hash, list)`, `get(script)` and `drop(script)`; the engine's rows stay readable as they are.
- `set` replaces that script's list and its hash, and no other script's; an empty list is one row with the entry empty, so a script that exposes nothing is told from one never filed.
- `get` answers `{exposed, hash}`: the list sorted, the hash `''` for a script never filed. Whether it is stale is the verb's, which knows the script's hash now.
- `drop` deletes the rows of a gone script.
- The branch reads no file: no fs, path or child_process.
- The names `open`, `set`, `get`, `drop` and the database passed in are this test's suggestion.
