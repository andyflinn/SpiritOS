# spirit/testicle/run/node/script.js

goal/G49.27, step 3. The box (Andy's Go): *"one runner per resource starts it once and runs every module needing it"*, *"a module that changes its node (grants, files, contacts) says so (own: true), and gets a node of its own; every other module shares one"*, *"setup is its own timed step with its own limit: a node or Chrome that does not come up is red as that, by name"*. Its test is `./script.js`.

`node spirit/testicle/run/node/script.js [<script or folder> ...]` runs every rule module whose resource is `node`, found as `../none/script.js` finds them.

- **One scratch node for the whole run**, started once before any module runs, when a module that shares it applies: its own step, limited to `test.limit.slow`, reported as *"the shared scratch node comes up"*. The node testicle hands its run (`SPIRIT_MOUNT_BASE`) is taken in place of one of its own (`scratchNode({ shared: true })`).
- The modules sharing it get it as `tools.node.node`; a module with `own: true` an empty holder, so it starts its own.
- Each script handed is judged by every module it fits before the next script (its success goes out once).
- Its node is let go once the run ends, unless a module let it go first.

The test plants a module sharing the node, one with `own: true` and one of no node, and runs `main()` on a reporter it keeps, its node a stand-in:

- its node up, the setup step is green by its name; not up, red by its name, and the modules still run;
- it runs the node modules and no other;
- the sharing module gets the run's node, the own one an empty holder of its own;
- its node is let go once the run ends.

## One node and one Chrome, handed (goal/G49.70)

Andy, 2026-12-16: *"all general tests broswer or node or none, MUST rely only on the browser and the node provided."*; *"the app mount rules etc. can rely on the one provided node. you just reset it"*.

- Handed a node and a Chrome (`SPIRIT_MOUNT_BASE`, `SPIRIT_MOUNT_RUN`, `SPIRIT_CHROME_PORT`, as testicle's world hands them), the runner and every rule it runs start no other node and no other Chrome. The test hands the runner the testicle-provided node and Chrome, named in its own run (it starts no world of its own; Andy, 2026-12-24: "ALL, NO FUCKING CHEATING!", every test uses the provided node and browser), runs the runner on desk's `script.js` and watches every process the runner starts: none may be a node (`spirit/server/script.js` without `--app`) or a Chrome main process. A runner cut short by the limit is red, never a vacuous green.
- Red on master at the time of writing: the node place rules start a node of their own for a copy of the tree. That also retires the bullet above that a module with `own: true` gets an empty holder and starts its own.
