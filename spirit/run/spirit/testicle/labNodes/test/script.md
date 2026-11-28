# spirit/testicle/labNodes/script.js

The lab's nodes and relays (goal/G47.3): lab's repo `repo://lab/repo/`, its nodes `repo://lab/node/<name>/`, a lock per node.
Once `repo://lab/labNodes.js`; a tool of the test system in the tree since goal/G49.27 (Andy: *"are they product (and adhere
to product rules) or are they tests?!"*), loaded by `spirit.requireScript`, its data staying in `repo://lab/`. Its test is
`./script.js`.

- **Where the lab is:** run from a checkout, `repo://lab/` beside its `spirit/run` (`LAB`, `REPO`, `NODES`, `LAB_REPO`;
  `NESTED` false, `FOUND` true).
- **From inside a lab node** (a tree holding `spirit/run` alone, under `repo://lab/node/<name>/`): its own copy finds the lab
  that node belongs to (`NESTED` true), as headLessChrome found the outer `labNodes.js` before.
- **No lab around:** a copy in a tree with neither finds none (`FOUND` false), hands out nothing (`no lab: ...`) and makes no
  lab there.
- **A hand-out:** `handOutSync('node')` answers a node of `POOLS.node` under `NODES`, its tree `<root>/spirit/run`, its lock
  holding this process's pid; `release()` removes the lock.
