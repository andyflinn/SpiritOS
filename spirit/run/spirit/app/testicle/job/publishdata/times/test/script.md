# spirit/app/testicle/job/publishdata/times/script.js, its own test

The saved times of a finished publishdata run, the ETA's ground: publishdata saves its overall runtime and the runtime of each step as `{ms, steps}`, in ms, written at the end of a finished run only. Judged in node, the module called in the suite's own process with a temp folder as the run folder of another tree; the checkout's state is never touched.

- `write({ms, steps})` writes `spirit/state/app/testicle/job/publishdata/data/times.json`, its own data folder, its spirit.state.<path>.data, as `{ms, steps}`, replacing what was there.
- `read(count, done, into)` answers the ETA in ms still to go: the saved times of the steps after the first `done` ones (`done` steps are over), less `into`, the ms already spent in the current step, never below zero. `read(4, 1, 5)` over steps 10, 20, 30, 40 answers 85; `read(4, 0, 0)` 100; `read(4, 4, 0)` 0.
- No file, or a steps list not `count` long: nothing, no guess.

## Another tree

`write`, `read`, `perFile` and `stored` take a last argument, the run folder of the tree whose `times.json` they mean; left out, the node's own. publishdata called inside its suite hands it its planted tree.
