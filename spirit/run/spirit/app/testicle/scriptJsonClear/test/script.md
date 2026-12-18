# spirit/app/testicle/scriptJsonClear/script.js — its own test

The clearing of every `test/script.json` down to its spec root, the fourth of the engine's other modules (goal/G49.60, issue 11).

- `open(root, skip, fail)` answers `clear()`. `root` is the folder to walk, `skip(name, full)` says yes for a folder not to enter (it is asked of every folder below the root, with its name and its full path), and `fail(file, error)` is told of a file it could not clear. The module requires no app server, no database, no engine and no child process.
- `clear()` walks the root down through every folder and touches only a script's record, a `.json` right in a folder named `test` as spirit/path's isTestState judges it (goal/G49.70: `test/codeMirror.json`, the record of `codeMirror.js`, too, which the old rule of `script.json` alone left full). A folder that cannot be read is passed over. It answers the list of the files it cleared, as full paths, and reads the folders anew each time it is called.
- A file whose JSON is an object with a `spec` root is written back as exactly `{"spec": …}`, compact; a file with no spec root, not an object, or not JSON (empty included) is deleted. A file that cannot be cleared goes to `fail`, is not in the answer, and the walk goes on.
- The names are this test's suggestion; the engine's `clearScriptJson` is what it takes over. The engine keeps `skip` (its state folders, `.git`, `node_modules`, the vendored folders), the logging in `fail`, and the answer `{}` of the verb `script.json.clear`.
