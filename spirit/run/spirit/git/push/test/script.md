# spirit/git/push/script.js — its own test

The one push: one unified shared approach that makes sure the owner's commits go through. The push itself, git work
with its retries, is a trunk module, spirit/git/push/script.js, used by pushorigin and publishdata. Each case its own
clone with a bare origin in this suite's temp folder; the module's own `push`, required. The clones keep line endings
as written (`core.autocrlf` false, set on the second clone at its `git clone`, before its checkout), so that Git for
Windows' `autocrlf` true does not bring files back in CRLF and turn the cases with an unsaved edit red on Windows.

- It hands out `push`, a function, and nothing else.
- Given no repo, or one that is no clone, it answers `{ ok: false, reason }` and throws nothing.
- A detached HEAD is refused, saying so: the clone and origin as they were, and no branch called HEAD on origin.
- A rebase already in progress is refused, saying so, and is still in progress after (an `am` stopped on its patch, which keeps
  HEAD on its branch).
- A clash with origin: ok false; the clone's HEAD as it was, its unsaved edit and untracked file back, no rebase left
  in progress; origin unchanged.
- Behind origin with no clash it pushes: origin holds both commits, and the unsaved edit is back.
- It puts back exactly its own stash, or says it could not: a stash made meanwhile, by a pre-push hook, stays in the
  list, untouched.
- It commits nothing: the commit is pushorigin's own run, and publishdata pushes through this push and commits its one
  folder and nothing else. An unsaved edit is still unsaved after the push, and origin does not hold it.
