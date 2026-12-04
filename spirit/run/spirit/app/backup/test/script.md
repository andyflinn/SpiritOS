# spirit/app/backup/script.js — its own test

The backup app's interface (goal/G32.3), its `script.js` since it is a cgi app (goal/G49.31, box v9: *"api.js --> script.js:
the one verb run, taking nothing; status.get and status.get.json go"*). Owed since the rule *"every production script has its
own test"* (goal/G47.1, box v72). Required as the node reads it; its verb is judged by `spirit.checkArgs`.

- The node's path for the interface of `spirit.app.backup` (`appApiPath`) is this file.
- It exports `{ verbs }` and nothing else, its verbs a list of names (goal/G49.42: each verb's request and reply are in its
  `<verb>.json`, which the loader reads): it names no branch of its own.
- Its one verb is `run`, and it is the one verb `cgi/script.js` serves (*"A verb added to the server is added here, in the
  same commit."*).
- `run {}` takes nothing (Andy: *"the run command may later have arguments (restore etc, oos for now)"*): any argument is refused.
- G49.31's layout: every file it moves is gone from its old place and stands at its new one; `backup.js`, its test,
  `status.get.json` and `server/` are gone; `manifest.json` is the box's; `spirit.isAppPath` takes the folder as a cgi app.

## What its test must try to break

A verb listed that `cgi/script.js` does not serve, or served and not listed; an argument `run` lets through; a file G49.31
moves left behind.
