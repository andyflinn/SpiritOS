# spirit/app/testicle/cognitive/job/gaps/cgi/script.js — its own test

The cgi of the first cognitive job app (goal/G49.58, step 5). What it does with a scratch node, a stand-in model and planted scripts is tried by the app's own test, `../../test/script.js`; this test reads the file's contract.

- It serves the verbs the app declares, `run` and `complain`, and no other.
- It hands the agent the job file the app holds, and the callback is its own `complain`.
- It keeps no store of its own: no database, and the one file it writes is the `test/script.json` of a script.

## Its time left

goal/G49.70 (Andy: *"all time formatters will switch to that"*): the words of its progress that say how long is left (`about N min left`) are written by `spirit.formatTime`, from milliseconds; the script keeps no formatter of its own, `lasting` is gone.

## What its test must try to break

A third verb served; a callback to another verb; a database opened.
