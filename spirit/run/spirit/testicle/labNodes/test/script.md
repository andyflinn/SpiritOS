# spirit/testicle/labNodes/script.js

The lab's nodes and relays: lab's repo `repo://lab/repo/`, its nodes `repo://lab/node/<name>/`, no lock: one suite runs at a time.
A tool of the test system in the tree, loaded by `spirit.requireScript`, its data staying in `repo://lab/`. Its test is
`./script.js`.

- **Where the lab is:** run from a checkout, `repo://lab/` beside its `spirit/run` (`LAB`, `REPO`, `NODES`, `LAB_REPO`;
  `NESTED` false, `FOUND` true).
- **From inside a lab node** (a tree holding the checkout, its `lab/` files too, under `repo://lab/node/<name>/`, lab's `repo/` beside):
  its own copy finds the lab that node belongs to (`NESTED` true), by where it stands, though it holds a `lab/` of its own.
- **No lab around:** a copy in a tree with neither finds none (`FOUND` false), resets nothing (`no lab: ...`) and makes no
  lab there.
- **A lab node by name:** `node(name)` takes the named node of `NAMES`, resets it and answers; every git step it takes runs async, so the event loop of the process asking stays free all the while (a 100 ms timer keeps ticking); the node lies under `NODES`, its tree `<root>/spirit/run`, and no lock file is written. Nothing is held or handed out: one test runs at a time, so a user names the nodes it starts, the world `WORLD`, every other run `OTHERS`. `noteNode(name, pid)` writes the pid alone to `<name>.pid`; `release()` stops the node and removes its pid file. A name outside `NAMES` fails. Two asks of one process are taken one after the other, since git does one thing at a time in lab's repo.
- **Stopping a node:** `stopNode(name)` ends the whole process tree of the pid `noteNode(name, pid)` wrote, a process the
  node started included, as its app servers are. It ends them
  with `endTree` of spirit/job/run, whose own check holds the case of a process started detached; this test starts its
  processes through spirit/job/run, as every script outside spirit/job must (processRules).
- **Before a reset cleans a node's folder:** `endInFolder(dir)` ends every process whose command line names a path in that
  folder, and for one started by a spirit node the node with it, its own process and its parents excepted.
- **A reset that fails:** a broken worktree index is dropped and the reset tried again; any other failure is tried again only once every process in the folder has ended (waited for up to 10 s), and a failure with no process in the folder fails the reset at once, with no blind wait and retry.

## The snapshot handed by testicle

The lab nodes are updated once per run, not once per suite.

- **headNow()** answers the checkout's commit, read from its git files (HEAD, the ref, packed-refs), no process started.
- **A handed sha:** with `SPIRIT_LAB_SHA` in its environment, `snapshot()` and `node(name)` take that sha and scan nothing, whatever the checkout's commit is now: the run's own tree is that snapshot, and the nodes it resets match it.
- **snapshotNow()** takes a snapshot whatever is kept, and answers `{ sha, head }`, head read before the scan.

- **What a snapshot holds:** the whole checkout, its root files and its `lab/` files too (DESK.md, package.json, .gitattributes, bash/, lab/labMaster.js), but what the checkout's `.gitignore` leaves out, lab's own repo and nodes among it (suites of spirit and mergeRules read those root files, labRules and deadPathRules the `lab/` files).

- **Few processes per reset:** git runs as its real binary, not through the Windows launcher that starts a second git and a console; a node already clean at the same snapshot is answered after one `git status`, with no checkout, no clean and no process list; the process list runs for every slot that is not clean, a node noted on it or not; a slot at the same snapshot whose only leftovers are files git does not track has those files deleted after the process list, from the list its git status gave, with no checkout and no clean; a slot at an older snapshot whose only leftovers are files git does not track has them deleted the same way, then checks out the newer snapshot, rewriting only the files that changed between the two and checking for recased folders only among those, with no clean.
