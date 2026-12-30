# What turns a suite's verdict red, and which titles go

The module is `../script.js`, its test `./script.js`. The engine asks it, after each suite, which of the suite's checks are its own and which stored titles the run no longer reported. Its rules are checked directly, by calling it.

- `TITLES`, `OWN`: the nine checks the engine writes for every suite: nothing new in the run folder, no temp folder, no process left, it ends on its own, the run node, the run browser and the run node's app servers survive it, it starts no node, browser or relay, and it starts no browser (the start/stop suite's own, in place of the one before). `isOwn(title)` says whether a title is one of them.
- `turnsRed(title, verified)`: a red own check turns the suite's verdict red; a green one, or a red of the suite's own, does not by this rule.
- `cleansUnheard(run)`: unreported titles are deleted after every run of a suite that went to its end, whatever the suite: the script's own, a shared one, a batch, a whole-tree run or the classifier's; not after a killed or crashed run. A run with a check cut for time in it that still went to its end cleans too. Stale test rows are dropped after every completed run of a suite; the suite need not be all green for them to go.
- `unheard(rows, since)`: the titles of the stored rows last tested before `since`, each once, the own checks left out; with no `since`, none.
