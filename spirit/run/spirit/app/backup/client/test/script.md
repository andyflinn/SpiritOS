# spirit/app/backup/client/script.js — its own test

What a client knows of the backup (goal/G41.28): a status as `keep` was handed it, kept in the page's data set under the node
that served it. Owed since the rule *"every production script has its own test"* (goal/G47.1, box v72). It runs in a window of
its own beside the real `spirit/client/script.js`; in node it comes with its branch's interface, `spirit/app/backup/script.js`,
the one script that requires it.

- It stands at `spirit.app.backup.client`, where the loader puts a new app's `client/script.js` (goal/G49.23, box v22 Part 1;
  goal/G49.31: *"data.js --> client/script.js"*), with `keep`, `status`, `watch` and `branch`.
- `status()` is null before anything is kept.
- `branch` is `<node>/spirit.app.backup/backupStatus`, the branch this file alone names.
- `keep(status)` keeps it at `<branch>/now`, and `status()` answers it; a refusal (`ok: false`) or nothing lets it go,
  `status()` null again.
- `watch(fn)` is told the status on every change, null when it goes; it answers its release, after which it is told nothing.
- It translates nothing: a backup job on the stream writes nothing.
- In node, requiring `spirit/app/backup/script.js` brings it, and it stands at `spirit.app.backup.client`.

## What its test must try to break

A refusal kept as if it were a status; a watch that is not told when the status goes, or still told after its release;
a translator that keeps a job's rows; the branch moved off the serving node; the reads at the old `.data` place.
