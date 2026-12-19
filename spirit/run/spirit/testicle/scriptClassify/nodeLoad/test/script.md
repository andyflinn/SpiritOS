# spirit/testicle/scriptClassify/nodeLoad/script.js

The classifier's node side (goal/G47.1, box v94; goal/G49.8, a worker per script): `../../script.js` starts the scratch tree's
own copy of this file as a worker, handed one script's run path in `workerData.rel`, so the script is loaded through that
tree's spirit object and the classifier loads no module of another tree (goal/G49.27). Once code in a string the classifier
evaluated. Its test is `./script.js`.

- **Loaded any other way** (the classifier loads every script): it loads nothing, adds no handler, and hands out `load`.
- **As a worker, a script that loads:** told `{ err: '', exposed }` and no requires: a script's requires come from what its code names (goal/G49.75), not from what its load pulled in.
- **As a worker, a script that throws as it loads:** told `{ err }` with its error.
- **`load(rel, tell)`** answers what it told, and tells it to the hearer handed (the worker's port by default).
