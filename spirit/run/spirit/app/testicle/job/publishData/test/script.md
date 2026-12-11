# spirit/app/testicle/job/publishData/script.js — its own test

The publishData app's interface (goal/G49.32, box v7: the one-shot jobs *"become cgi apps with a verb run"*, each with *"script.js
declaring the one verb run"* and *"a run.json"*; run takes nothing). Judged on disc and in node; no node is started.

- Its `script.js` loads in node and declares its verbs.
- Its one verb is `run`, and `run` takes nothing.
- Its `run.json` describes `run` and takes nothing, as `script.js` declares it.
- It requires its own client, `spirit/app/testicle/job/publishData/client/script.js`, and the five verbs' description `spirit/server/app/verbs/script.js` (goal/G49.68), and no other script; in node, requiring it brings that client, at
  `spirit.app.testicle.job.publishData.client`.
- Its folder is a cgi app and a branch (`spirit.isAppPath`, `spirit.isBranchPath`): `cgi/script.js`, `script.js`,
  `client/script.js` and `manifest.json`, no `server/script.js` and no `element/script.js`.
