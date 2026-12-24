# spirit/testicle/labNodes/script.js

The lab's nodes and relays (goal/G47.3): lab's repo `repo://lab/repo/`, its nodes `repo://lab/node/<name>/`, a lock per node.
Once `repo://lab/labNodes.js`; a tool of the test system in the tree since goal/G49.27 (Andy: *"are they product (and adhere
to product rules) or are they tests?!"*), loaded by `spirit.requireScript`, its data staying in `repo://lab/`. Its test is
`./script.js`.

- **Where the lab is:** run from a checkout, `repo://lab/` beside its `spirit/run` (`LAB`, `REPO`, `NODES`, `LAB_REPO`;
  `NESTED` false, `FOUND` true).
- **From inside a lab node** (a tree holding the checkout, its `lab/` files too, under `repo://lab/node/<name>/`, lab's `repo/` beside):
  its own copy finds the lab that node belongs to (`NESTED` true), by where it stands, though it holds a `lab/` of its own.
- **No lab around:** a copy in a tree with neither finds none (`FOUND` false), hands out nothing (`no lab: ...`) and makes no
  lab there.
- **A hand-out:** `handOut('node')` answers, and every git step it takes runs async, so the event loop of the process asking stays free all the while (a 100 ms timer keeps ticking; a hand-out that froze it ran past a check's limit on Andy's node, goal/G49.75); a node of `POOLS.node` under `NODES`, its tree `<root>/spirit/run`, its lock
  holding this process's pid; `release()` removes the lock.
- **The lab lock:** `withLabLock(fn)` runs fn while no other process holds the lab (`.lab.lock` in the node folder) and answers what fn answers; every git step on the lab repository's worktrees, in labNodes and in the testicle lab app, runs under it, as git refuses two worktree adds at once.
- **Stopping a node:** `stopNode(name)` ends the whole process tree of the pid `noteNode(name, pid)` wrote, a process the
  node started included, as its app servers are (goal/G49.70: app servers outlived their node in wsl's labs). It ends them
  with `endTree` of spirit/job/run, whose own check holds the case of a process started detached; this test starts its
  processes through spirit/job/run, as every script outside spirit/job must (processRules).
- **Before a reset cleans a node's folder:** `endInFolder(dir)` ends every process whose command line names a path in that
  folder, and for one started by a spirit node the node with it, its own process and its parents excepted (Andy, goal/G49.70:
  a node of the morning, noted nowhere, held a lab folder and stopped publishdata; "correct my node and its lab").
- **The suites that may start a node, a browser or a relay:** `STARTS_ALLOWED`, path prefixes: the relay suites, publishdata and the lab tool's own suites, testicle's lab suite among them (Andy, 2026-12-24, goal/G49.75, Q63: *"yes"*), the none runner by its own test folder only, never the runner suites (goal/G49.70, Andy: *"agreed to set of excptions."*); the node and browser runners' test folders are off the list since their whole-runner check went (Andy, 2026-12-24: *"why the fuck would a check run a whole fucking suite????"*). labRules and testicle's engine both read it, so the two judge the same set.

## The snapshot handed by testicle (goal/G49.70)

Andy, 2026-12-16: the lab nodes are updated once per run, not once per suite. Every suite process used to scan the whole checkout for its first hand-out (about 0.37 s each on Windows).

- **headNow()** answers the checkout's commit, read from its git files (HEAD, the ref, packed-refs), no process started.
- **A handed sha:** with `SPIRIT_LAB_SHA` in its environment, `snapshot()` and `handOut` take that sha and scan nothing, whatever the checkout's commit is now: the run's own tree is that snapshot, and its hand-outs match it. A hand-out that took its own once the commit moved scanned Andy's whole Windows checkout after every pull, past a 15 s limit (goal/G49.75).
- **snapshotNow()** takes a snapshot whatever is kept, and answers `{ sha, head }`, head read before the scan.

- **What a snapshot holds:** the whole checkout, its root files and its `lab/` files too (DESK.md, package.json, .gitattributes, bash/, lab/labMaster.js), but what the checkout's `.gitignore` leaves out, lab's own repo and nodes among it (wsl, goal/G49.75: suites of spirit and mergeRules read those root files, labRules and deadPathRules the `lab/` files).

- **Few processes per hand-out:** git runs as its real binary, not through the Windows launcher that starts a second git and a console; a node already clean at the same snapshot is handed out after one `git status`, with no checkout, no clean and no process list; the process list runs for every slot that is not clean, a node noted on it or not; a slot at the same snapshot whose only leftovers are files git does not track has those files deleted after the process list, from the list its git status gave, with no checkout and no clean; a slot at an older snapshot whose only leftovers are files git does not track has them deleted the same way, then checks out the newer snapshot, rewriting only the files that changed between the two and checking for recased folders only among those, with no clean (goal/G49.75: on Windows a checkout, a clean and the folder check for recased names took a hand-out past a second) (goal/G49.75: lab hand-outs were most of the processes testicle started on Andy's machine; then two lab nodes noted nowhere, their suites gone, held personal1 and personal2 on his Windows node, every reset there failed, and every hand-out ran past its limit).
