# spirit/crashFile/script.js

A crash file is limited in size, and goes red somewhere, so it gets fixed at once. An app server's crash file is in its own state, the node's in the node state; the launcher writes them.

`write(dir, record)` writes `crash.json` in `dir`, the newest crash only: `at`, `commit` (the tree's HEAD), `count` (crashes since the file was cleared) and what the record gives (`error`, `stack`, `pid`), never past `MAX_BYTES` (8192): a long stack is cut. `read(dir)` answers it, or null. `appStateOf(script)` is the state folder of the app whose server or cgi script it is, `spirit/state/app/<name>/`; `nodeState()` is `spirit/state/`. `noteCrashesIn(dir)` hooks the process's uncaught errors: each writes the file; with no other handler the process then says the error and exits 1, with another handler that one ends it.

The launcher, spirit/server/script.js, calls `noteCrashesIn` for the node or relay (`nodeState()`) and for every app server it starts with `--app` (`appStateOf`), never for `--run`. The job engine writes the file for an app server it ran that ended with an error and wrote none since it started (killed, out of memory), from the last error lines it keeps.

Its test is `./script.js`: every file under a folder of its own in the system temp folder, removed after; the two handler checks run a node process of their own that crashes.
