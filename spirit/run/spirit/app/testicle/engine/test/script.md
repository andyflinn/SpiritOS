# spirit/app/testicle/engine/script.js: its own test

testicle's engine keeps the tables of testicle.db in sync with run:// and runs the suites. Its rules are modules of their own beside it, each checked by calling it: `order`, `result`, `ttl`, `starts`, `hold`, `choose`, `verdict`, `gap`, `leftover`, `limits` and `processes`. No suite restarts the node with a second testicle on fake suites.

Its test, `./script.js`, asks only the testicle-provided node, never the node testicle runs on: no test touches that node. Testicle is off there, so the test switches it on, asks its one question and switches it off again, taking away what testicle wrote in its state meanwhile, as testicle's server suite does:

- There testicle sees only its fakes folder, so the test puts one empty fake script in it, `spirit/app/testicle/temp/zzHold/script.js`, and takes it away at its end.
- Holding that script, which has no red, is refused `no-current-red`, and no hold is taken.

## Crashes go red

Every 5 s the engine reads its node's crash files (spirit/crashFile): spirit/state/crash.json for the node, spirit/state/app/<name>/crash.json for each app. Each becomes a red row 'it ran without a crash', severity 0.95, on the crashed script, spirit/server/script.js or the app's server (else cgi) script, under that script's own suite. When a run of that suite passes and the crash came before the run started, the crash file goes, and the row with the run's unreported titles; a crash file still there turns red again at the next read.

## One world at a time

- A new world is booted only once the world process before it has exited.
- A run of a suite for one script that ends by itself, exit 0, having judged no check of that script, retires that script and suite pair, its rows with it, instead of a red row it ends on its own; the suite's own script keeps its pair. A pair comes back when the suite judges that script again.

## The sweep spares the world's node

- After a run and before the next, the sweep ends what lab pid files name and no living holder keeps. A lab node whose pid file names the world, or a process of its tree, as holder is the world's, with every process its pid file names, though a suite stopped it and started it again outside the world's process tree (the restart suite does): its node is not ended, so the next run is handed it.
- The restart suite is judged on no survival row, as it stops and starts the provided node by design. After its run the world is still asked once, so it notes the node's new process and its app servers, and the next suite is not judged as having started the node again.
