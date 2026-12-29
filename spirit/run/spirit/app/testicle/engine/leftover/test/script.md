# The look for processes a suite left behind

The module is `../script.js`, its test `./script.js`. The engine calls `look` the moment a suite's process has ended, in the same step that ends the run, not a few seconds later: once all its rows have reported, leftover processes are killed at once. Its rules are checked directly, by calling it.

- `judged(j)`: the look is made for a run of one script's suite that was not stopped; a classification run, a batch, a stopped run, or a run with no process of its own gets none.
- `look(j, find, end, write)`: asks `find` for what the run started that still runs, ends all of it, and writes the check "it leaves no process behind": green when nothing was left, red otherwise. It waits on no timer: it answers as soon as `find` does.
