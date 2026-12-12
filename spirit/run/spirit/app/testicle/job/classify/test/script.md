# spirit/app/testicle/job/classify/script.js — its own test

The job that runs the classifier (goal/G49.60, issue 12): `spirit.app.testicle.job.classify`, intrinsic and internal, no node verb, built on `spirit.job.run`, the way `job/run` is.

- `start({classifier, scripts, cwd, limitMs})` runs `node <classifier> <scripts...>` in `cwd` and answers a handle at once: `pid`, `kill`, `onLine`, and `done`, which ends with `{exitCode, ended, ms}`. The engine passes the classifier's own path (`spirit/testicle/scriptClassify/script.js`); the test passes a planted one.
- `ended` is `exit`, `limit` or `cancelled`; the process and every process it started are gone after limit and kill. A classifier that does not exist ends with a non-zero exit code.
- The scripts to classify reach the classifier as its command-line arguments.
- One thing at a time across run and classify (a classify asked during a run waits) is the engine's, with its own test; this job only starts and stops the process.
- The names are this test's suggestion.
