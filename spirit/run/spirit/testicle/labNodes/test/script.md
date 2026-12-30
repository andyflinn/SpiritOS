# spirit/testicle/labNodes/script.js

The lab's nodes and relays: lab's repo `repo://lab/repo/`, its nodes `repo://lab/node/<name>/`, no lock: one suite runs at a time.
A tool of the test system in the tree, loaded by `spirit.requireScript`, its data staying in `repo://lab/`. Its test is
`./script.js`.

- **Where the lab is:** run from a checkout, `repo://lab/` beside its `spirit/run` (`LAB`, `REPO`, `NODES`, `LAB_REPO`;
  `NESTED` false, `FOUND` true).
- **From inside a lab node** (a tree holding the checkout, its `lab/` files too, under `repo://lab/node/<name>/`, lab's `repo/` beside):
  its own copy finds the lab that node belongs to (`NESTED` true), by where it stands, though it holds a `lab/` of its own.
- **No lab around:** a copy in a tree with neither finds none (`FOUND` false), hands out nothing (`no lab: ...`) and makes no
  lab there.
- **A hand-out:** `handOut('node')` answers, and every git step it takes runs async, so the event loop of the process asking stays free all the while (a 100 ms timer keeps ticking); a node of `POOLS.node` under `NODES`, its tree `<root>/spirit/run`, and no lock file written. It hands the first node of the pool this process does not hold and whose `<name>.pid` names no living node of another holder (a living one, or none named), without waiting; with none left it fails at once, naming each node's node pid and holder. The hand-out writes `0 <holder>` to `<name>.pid` at once, so a tree with no node on it yet is held too; `noteNode(name, pid)` writes `<pid> <holder>`, the holder this process, or the holder already named while it lives; `stopNode` ends the node and keeps a living holder named. `release()` stops the node and removes its pid file, and the next hand-out of this process may take it again.
- **The lab lock:** `withLabLock(fn)` runs fn while no other process holds the lab (`.lab.lock` in the node folder) and answers what fn answers; every git step on the lab repository's worktrees, in labNodes and in the testicle lab app, runs under it, as git refuses two worktree adds at once.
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
- **A handed sha:** with `SPIRIT_LAB_SHA` in its environment, `snapshot()` and `handOut` take that sha and scan nothing, whatever the checkout's commit is now: the run's own tree is that snapshot, and its hand-outs match it.
- **snapshotNow()** takes a snapshot whatever is kept, and answers `{ sha, head }`, head read before the scan.

- **What a snapshot holds:** the whole checkout, its root files and its `lab/` files too (DESK.md, package.json, .gitattributes, bash/, lab/labMaster.js), but what the checkout's `.gitignore` leaves out, lab's own repo and nodes among it (suites of spirit and mergeRules read those root files, labRules and deadPathRules the `lab/` files).

- **Few processes per hand-out:** git runs as its real binary, not through the Windows launcher that starts a second git and a console; a node already clean at the same snapshot is handed out after one `git status`, with no checkout, no clean and no process list; the process list runs for every slot that is not clean, a node noted on it or not; a slot at the same snapshot whose only leftovers are files git does not track has those files deleted after the process list, from the list its git status gave, with no checkout and no clean; a slot at an older snapshot whose only leftovers are files git does not track has them deleted the same way, then checks out the newer snapshot, rewriting only the files that changed between the two and checking for recased folders only among those, with no clean.
