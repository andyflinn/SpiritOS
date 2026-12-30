# pullorigin

goal/G47.1. Its test is `./pullorigin.js`: each case its own clone with a bare origin and a second clone that pushes to it, in the temp folder; the clones keep line endings as written (`core.autocrlf` false, set at each `git clone`).

pullorigin is the counterpart of pushorigin, for plain use. It pulls to the front of master, past anything that blocks it, and pushes its owner's changes; it does nothing more, and does not restart the node.

## Requirements

- Given no repo, or a folder that is no clone, it answers `{ ok: false, reason }` and throws nothing.
- Its owner's edited and new files are committed and pushed; the clone ends at the front of master (on master, at origin's master, nothing unsaved, nothing in progress).
- Behind origin, it takes origin's newest and lays its owner's change on top.
- With nothing of its own and nothing new on origin, it ends well and makes no commit.
- Where its owner and origin changed the same line, its owner's line wins, and it is pushed.
- A rebase left in progress is ended; a merge left in progress is ended; either way the clone ends at the front of master.
- A detached HEAD goes back to master, its own commit kept on a branch `pullorigin-<time>`.
- A clash no side wins (origin deleted a file its owner changed) leaves master at origin's, its owner's commit kept on a branch `pullorigin-<time>`, and its answer says so.
- Run with no argument, as Run starts it, from a folder that is no repo, it syncs the clone it lives in, and its line says ok. The check copies into its clone only the files that process can load (spirit/script.js and the engine, every script a spirit.requireScript call in them names, from there on, and the top-level spirit/*.json verb files), and keeps those copies out of git with the clone's own exclude file, so pullorigin commits and pushes its own script alone.

## What would make it red

- A change of its owner's left uncommitted or unpushed, or the clone anywhere but the front of master after a run.
- Origin's line winning over its owner's on the same line.
- Anything in progress left in progress.
- A commit of its owner's lost: neither on master nor on a `pullorigin-` branch.

## On a node that is not the repo owner, origin's test/script.json wins (goal/G49.75)

On a node that does not own the repo, a pull always wipes out the local copy of a `test/script.json`. Who the owner is, `spirit/git/owner/script.js` answers.

- On a node that is not the owner, before it commits the clone's changes, it throws away every local `test/script.json` change: an edited one goes back to the clone's HEAD, a staged or untracked new one is removed. It ends well, the record as origin has it, origin's master holding neither new record and the clone's other changes, and its words say how many it threw away.
- On the owner's node a local `test/script.json` change is committed and pushed like any other file.
