# spirit/app/testicle/job/run/script.js — its own test

The job that runs one suite process (goal/G49.60, issue 12): `spirit.app.testicle.job.run`, intrinsic and internal, no node verb, built on `spirit.job.run`.

- `start({suite, cwd, limitMs})` runs `node <suite>` in `cwd` and answers a handle at once: `pid`, `kill`, `onLine`, and `done`, which ends with `{exitCode, ended, ms}`.
- `ended` is `exit`, `limit` (limitMs passed) or `cancelled` (kill); the process and every process it started are gone after limit and kill.
- A suite that does not exist ends with a non-zero exit code; it does not hang the job.
- The engine decides which suite is next and reads the verdict; the job only starts and stops the process. The batch of general tests, the classifier job and the one-thing-at-a-time order across both are the engine's and the classify job's tests.
- The `start` name and its options are this test's suggestion; they follow the handle of `spirit.job.run`.
