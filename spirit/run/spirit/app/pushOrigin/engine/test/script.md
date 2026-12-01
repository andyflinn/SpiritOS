# spirit/app/pushOrigin/engine/script.js — its own test

pushOrigin's engine (goal/G43.21; goal/G49.32, box v7: *"pushOrigin/pushOrigin.js --> pushOrigin/engine/script.js, its command line
over spirit/git/push"*). Its test is `./script.js`: a scratch clone with a bare origin of its own in the temp folder, holding a
copy of the engine where the app keeps it, run with no argument from a folder that is no repo. What can go wrong in the push
itself is judged by `spirit/git/push/test/script.js`.

Andy, Q1: *"it will push the repo it's in."*

## Requirements

- Run with no argument, as its command line starts it, it ends well, and its origin then holds the commit of the repo the
  script lives in.
- It hands out `pushOrigin` and `ownClone`.
- `pushOrigin` given no repo answers `{ ok: false, reason }` and throws nothing, a missing repo refused as it always was.
- Its code pushes through `spirit/git/push/script.js` and holds no git push or rebase of its own.

## Its run commits every change and pushes to master (goal/G49.40)

Andy: *"pushOrigin must commit and push to master as well"*, and *"when i tell YOU to push, commit is implied as well"*. The commit is
pushOrigin's only: `spirit/git/push` stays push-only, since publishData pushes through it and commits its one folder and nothing
else (goal/G19.6). Judged on `pushOrigin({repo})`, what the app's `cgi/script.js` runs for `run` and its command line runs, given a
scratch clone with a bare origin of its own in this suite's temp folder; its git runs with no `GIT_*` variable. The commit's words are
not judged: Andy never named them.

- On a clone with an edited tracked file and a new file it ends ok.
- Origin's master then holds the edited file as edited, and the new file.
- The clone then has no change left uncommitted.
- An ignored file (`.gitignore`) is not committed, judged on a run that committed the others.
- From a clone on another branch it puts its changes on origin's master, and makes no such branch on origin (judged on a run that
  reached origin's master).

## It fails only on a file that needs merging (goal/G49.40)

Andy: *"push/pull Origin may only fail if a file needs actual merging.."*. A second clone pushes origin's side.

- Behind origin by a commit of another file, with unsaved edits, it ends ok, and origin's master then holds both origin's commit and
  the clone's edit.
- On a detached HEAD it ends ok, and puts the clone's changes on origin's master.
- Where origin changed the same line of a file the clone changed, it ends not ok, its reason names that file, and the clone is left as
  it was: its HEAD, its edit in the file, no rebase or merge in progress, and staged exactly what its owner had staged before the run
  (the new file, not the edited one).
