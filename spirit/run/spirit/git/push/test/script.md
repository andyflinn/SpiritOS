# spirit/git/push/script.js — its own test

The one push (goal/G5.1, Andy: *"one unified shared approach, that ensures my commits go through"*), moved out of pushOrigin into a
trunk module (goal/G49.32, box v7: *"the push itself, pushOrigin's git work with its retries, moves out of both apps into a trunk
module, spirit/git/push/script.js"*), with its tests. Each case its own clone with a bare origin in this suite's temp folder; the
module's own `push`, required. The clones keep line endings as written (`core.autocrlf` false, set on the second clone at its
`git clone`, before its checkout): under Git for Windows' `autocrlf` true, files came back in CRLF and the three cases with an
unsaved edit were red on Windows alone (goal/G47.1).

- It hands out `push`, a function, and nothing else.
- Given no repo, or one that is no clone, it answers `{ ok: false, reason }` and throws nothing.
- A detached HEAD is refused, saying so (goal/G19.6, the box: *"it refuses a detached HEAD"*): the clone and origin as they were,
  and no branch called HEAD on origin.
- A rebase already in progress is refused, saying so, and is still in progress after (an `am` stopped on its patch, which keeps
  HEAD on its branch).
- A clash with origin (goal/G5.1): ok false; the clone's HEAD as it was, its unsaved edit and untracked file back, no rebase left
  in progress; origin unchanged.
- Behind origin with no clash it pushes: origin holds both commits, and the unsaved edit is back.
- It puts back only its own stash (goal/G19.6, the box: *"pushOrigin puts back exactly its own stash, or says it could not"*): a
  stash made meanwhile, by a pre-push hook, stays in the list, untouched.
- It commits nothing (goal/G49.40: the commit is pushOrigin's own run, since publishData pushes through this push and commits its one
  folder and nothing else, goal/G19.6): an unsaved edit is still unsaved after the push, and origin does not hold it.
