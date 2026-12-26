# spirit/app/testicle/engine/script.js: its own test

testicle's engine keeps the tables of testicle.db in sync with run:// and runs the suites. Its rules are modules of their own beside it, each checked by calling it: `order`, `result`, `ttl`, `starts`, `hold`, `choose`, `verdict`, `gap`, `leftover`, `limits` and `processes`. The suite that restarted the node with a second testicle on fake suites is gone (Andy, 2026-12-23, goal/G49.75, Q52: *"yes"* to checking the engine's rules directly; Q54: *"yes"* to deleting the old suite).

Its test, `./script.js`, asks only the testicle-provided node, never the node testicle runs on (Andy, 2026-12-23, Q56: *"yes"*; *"MY NODE CANNOT BE TOUCHED BY FUCKING TESTS"*). Testicle is off there, so the test switches it on, asks its one question and switches it off again, taking away what testicle wrote in its state meanwhile, as testicle's server suite does (Andy, 2026-12-23, Q57: *"yes"*):

- There testicle sees only its fakes folder, so the test puts one empty fake script in it, `spirit/app/testicle/temp/zzHold/script.js`, and takes it away at its end (Andy, 2026-12-23, Q60: *"yes"*).
- Holding that script, which has no red, is refused `no-current-red`, and no hold is taken.

## Crashes go red (goal/G49.75, the box section "Crash files", green from Andy 2026-12-24)

Every 5 s the engine reads its node's crash files (spirit/crashFile): spirit/state/crash.json for the node, spirit/state/app/<name>/crash.json for each app. Each becomes a red row 'it ran without a crash', severity 0.95, on the crashed script, spirit/server/script.js or the app's server (else cgi) script, under that script's own suite. When a run of that suite passes and the crash came before the run started, the crash file goes, and the row with the run's unreported titles; a crash file still there turns red again at the next read.

## The sweep spares the world's node (goal/G49.75)

- After a run and before the next, the sweep ends what lab pid files name and no living holder keeps. A lab node whose lock the world holds is the world's, with every process its pid file names, though a suite stopped it and started it again outside the world's process tree (the restart suite does): its node is not ended, so the next run is handed it.
- The restart suite is judged on no survival row, as it stops and starts the provided node by design. After its run the world is still asked once, so it notes the node's new process and its app servers, and the next suite is not judged as having started the node again.
