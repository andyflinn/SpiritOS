# spirit/testicle/scriptClassify/nodeLoad/script.js

The classifier's node side (goal/G47.1, box v94; goal/G49.8, a worker per script): `../../script.js` starts the scratch tree's
own copy of this file as a worker, handed one script's run path in `workerData.rel`, so the script is loaded through that
tree's spirit object and the classifier loads no module of another tree (goal/G49.27). Once code in a string the classifier
evaluated. Its test is `./script.js`.

- **Loaded any other way** (the classifier loads every script): it loads nothing, adds no handler, and hands out `load`.
- **As a worker, a script that loads:** told `{ err: '', exposed }` and no requires: a script's requires come from what its code names (goal/G49.75), not from what its load pulled in.
- **As a worker, a script that throws as it loads:** told `{ err }` with its error, also when `spirit.requireScript` answers the failed load with its error as a value instead of throwing; that error is never taken for the script's exports. The classifier's suite checks it: its page script, which fails on the node, is told browser-only.
- **`load(rel, tell)`** answers what it told, and tells it to the hearer handed (the worker's port by default).

## The spirit object's members (goal/G49.75)

For spirit/script.js it files the spirit object's own members beside what requireScript answers for it (its branch's verbs), waiting for that answer when it comes as a promise, with the branch's client and the names the core puts on itself with `self.<name> =` (faceLink, transport, faceState: set only once a face page starts, so no load sees them; goal/G49.75: the spirit object's members filed): the functions and values the core itself hands out, requireScript, runRoot, checkArgs and the like, and no script placed on it (a member holding a script, or a namespace of placed scripts, is left out). The mount page files the page's own members the same way, so wsl's exposed-names rule reads the spirit object from the one table.
