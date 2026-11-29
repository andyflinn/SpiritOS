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
