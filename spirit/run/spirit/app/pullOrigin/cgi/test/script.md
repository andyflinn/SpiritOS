# spirit/app/pullOrigin/cgi/script.js — its own test

pullOrigin as a cgi app, one pull per call of its verb `run` (goal/G49.32, box v7: the one-shot jobs *"become cgi apps with a verb run"*
as backup is, *"cgi/script.js serving run (it answers started and works on, its prints and publishings on the app's job)"*; *"run
works on the clone the app stands in"*). The real `cgi/script.js` of this tree, on a scratch node with pullOrigin switched on.

No real clone is touched. A lab node's tree is a worktree of `repo://lab/repo`, so the clone it stands in would be that one.
Before the node starts, the app's own folder in the tree is made a clone of its own, the nearest one its `cgi/script.js` finds,
every file in it ignored, with a bare origin in this suite's temp folder. `run` is asked only once the clone the app stands in is
that one, and the planted `.git` goes after.

- The clone its cgi script stands in is that scratch clone, not the repo.
- `run` answers `{ started: true }` at once.
- It prints one line on its job's log, saying `pullOrigin: ok`.
- Its app's job says `done`, with that line's text.
- the clone then stands at the front of origin's master, holding the commit it did not hold.
- The repo this suite runs in is as it was: its HEAD and its `origin/master` untouched.
