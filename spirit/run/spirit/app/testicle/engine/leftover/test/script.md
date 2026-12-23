# The look for processes a suite left behind

goal/G49.75. The module is `../script.js`, its test `./script.js`. The engine calls `look` the moment a suite's process has ended, in the same step that ends the run, not a few seconds later (Andy, 2026-12-23, goal/G49.75: *"if all testicle row have reported, why the fuck not just KILL leftover processes instantly?"*). Andy, 2026-12-23, Q52: *"yes"* to checking the engine's rules directly.

- `judged(j)`: the look is made for a run of one script's suite that was not stopped; a classification run, a batch, a stopped run, or a run with no process of its own gets none.
- `look(j, find, end, write)`: asks `find` for what the run started that still runs, ends all of it, and writes the check "it leaves no process behind": green when nothing was left, red otherwise. It waits on no timer: it answers as soon as `find` does.
