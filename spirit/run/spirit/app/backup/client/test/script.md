# spirit/app/backup/client/script.js — its own test

What a client knows of the backup: nothing yet (goal/G49.31). `status.get` is gone and Desk's backup line reads the app's
job, so the client keeps no status; Andy: *"looks like the backup app now can have a ui as soon as i decide to build one"*.
Owed since the rule *"every production script has its own test"* (goal/G47.1, box v72). It runs in a window of its own beside
the real `spirit/client/script.js`; in node it comes with its branch's interface, `spirit/app/backup/script.js`, the one
script that requires it.

- It stands at `spirit.app.backup.client`, where the loader puts a new app's `client/script.js` (goal/G49.23, box v22 Part 1;
  goal/G49.31: *"data.js --> client/script.js"*).
- It keeps no `status.get` answer: no `keep`, `status`, `watch` or `branch`.
- Its code names no `backupStatus` and no `status.get`.
- It writes nothing: once it has loaded and a backup job has come on the stream, `<node>/spirit.app.backup` holds nothing.
- In node, requiring `spirit/app/backup/script.js` brings it, and it stands at `spirit.app.backup.client`.

## What its test must try to break

A store of the gone status left in place; a translator that keeps a job's rows; the reads at the old `.data` place.
