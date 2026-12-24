# What turns a suite's verdict red, and which titles go

goal/G49.75. The module is `../script.js`, its test `./script.js`. The engine asks it, after each suite, which of the suite's checks are its own and which stored titles the run no longer reported. The engine's own suite checked these through a second testicle; Andy, 2026-12-23, Q52: *"yes"* to checking the engine's rules directly.

- `TITLES`, `OWN`: the eight checks the engine writes for every suite: nothing new in the run folder, no temp folder, no process left, it ends on its own, the run node, the run browser and the run node's app servers survive it, and it starts no node, browser or relay. `isOwn(title)` says whether a title is one of them.
- `turnsRed(title, verified)`: a red own check turns the suite's verdict red; a green one, or a red of the suite's own, does not by this rule.
- `cleansUnheard(run)`: unreported titles are deleted only after a run of the script's own suite that ended on its own: not a batch, not a whole-tree run, not killed, not crashed. A run with a check cut for time in it that still went to its end cleans too (Andy, 2026-12-24, goal/G49.75, Q99): otherwise a slow check anywhere left a removed title red for ever.
- `unheard(rows, since)`: the titles of the stored rows last tested before `since`, each once, the own checks left out; with no `since`, none.
