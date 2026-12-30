# spirit/app/pushorigin/engine/script.js — its own test

pushorigin's engine. Its test is `./script.js`: a scratch clone with a bare origin of its own in the temp folder, holding a
copy of the engine where the app keeps it, run with no argument from a folder that is no repo. What can go wrong in the push
itself is judged by `spirit/git/push/test/script.js`.

It pushes the repo it is in.

## Requirements

- Run with no argument, as its command line starts it, it ends well, and its origin then holds the commit of the repo the
  script lives in.
- It hands out `pushorigin` and `ownClone`.
- `pushorigin` given no repo answers `{ ok: false, reason }` and throws nothing, a missing repo refused as it always was.
- Its code pushes through `spirit/git/push/script.js` and holds no git push or rebase of its own.

## Its run commits every change and pushes to master (goal/G49.40)

pushorigin commits and pushes to master: a push implies the commit. The commit is
pushorigin's only: `spirit/git/push` stays push-only, since publishdata pushes through it and commits its one folder and nothing
else (goal/G19.6). Judged on `pushorigin({repo})`, what the app's `cgi/script.js` runs for `run` and its command line runs, given a
scratch clone with a bare origin of its own in this suite's temp folder; its git runs with no `GIT_*` variable. The commit's words are
not judged: no rule names them.

- On a clone with an edited tracked file and a new file it ends ok.
- Origin's master then holds the edited file as edited, and the new file.
- The clone then has no change left uncommitted.
- An ignored file (`.gitignore`) is not committed, judged on a run that committed the others.
- From a clone on another branch it puts its changes on origin's master, and makes no such branch on origin (judged on a run that
  reached origin's master).

## It fails only on a file that needs merging (goal/G49.40)

pushorigin and pullorigin fail only when a file needs actual merging. A second clone pushes origin's side.

- Behind origin by a commit of another file, with unsaved edits, it ends ok, and origin's master then holds both origin's commit and
  the clone's edit.
- On a detached HEAD it ends ok, and puts the clone's changes on origin's master.
- Where origin changed the same line of a file the clone changed, it ends not ok, its reason names that file, and the clone is left as
  it was: its HEAD, its edit in the file, no rebase or merge in progress, and staged exactly what its owner had staged before the run
  (the new file, not the edited one).

## On a node that is not the repo owner, no test/script.json goes to origin (goal/G49.75)

The push to origin (GitHub) is what is guarded; the labs repo stays unrestricted. pushorigin is protected against mistakes, so that there is one canonical version of each `test/script.json`. Who the owner is, `spirit/git/owner/script.js` answers.

- On a node that is not the owner, its commit leaves every changed `test/script.json` out: it ends ok, origin master holds the other changes and not the record, and the record stays in the clone, uncommitted.
- A push from a node that is not the owner carrying a `test/script.json` to GitHub is refused by the repo's pre-push hook, `spirit/git/hook/script.js`, not here.
- On the owner's node a changed `test/script.json` is committed and pushed like any other file.
- The case at the top, which runs pushorigin as a process in its clone, copies into the clone only the files that process can load: spirit/script.js and the engine, every script a spirit.requireScript call in them names, from there on, and the top-level spirit/*.json verb files, about 100 files, never the whole tree, and none of the records, since its scratch origin has no owner.
