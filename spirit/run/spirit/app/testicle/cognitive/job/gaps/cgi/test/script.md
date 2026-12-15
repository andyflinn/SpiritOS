# spirit/app/testicle/cognitive/job/gaps/cgi/script.js — its own test

The cgi of the first cognitive job app (goal/G49.58, step 5). What it does with a scratch node, a stand-in model and planted scripts is tried by the app's own test, `../../test/script.js`; this test reads the file's contract.

- It serves the verbs the app declares, `run` and `complain`, and no other.
- It hands the agent the job file the app holds, and the callback is its own `complain`.
- It keeps no store of its own: no database, and the one file it writes is the `test/script.json` of a script.

## Its time left

goal/G49.70 (Andy: *"all time formatters will switch to that"*): the words of its progress that say how long is left (`about N min left`) are written by `spirit.formatTime`, from milliseconds; the script keeps no formatter of its own, `lasting` is gone.

## What its test must try to break

A third verb served; a callback to another verb; a database opened.

The job is also run here whole, with a stand-in agent that reads the files it is handed, in a temp tree: it passes the model four files, script, test, doc and facts, the facts being the script's test/script.json without its cognitive section; that copy lies in a temp folder outside the checkout while the model reads it, and after a run that ends in an answer or in a refusal the checkout holds no file of the job but the script's own script.json and its temp folder holds no file (Andy: the extra file goes in the temp folder, and the job deletes every file).
