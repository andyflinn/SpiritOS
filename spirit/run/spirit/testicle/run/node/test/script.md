# spirit/testicle/run/node/script.js

One runner per resource starts it once and runs every module needing it. A module that changes its node (grants, files, contacts) says so (`own: true`) and gets a node of its own; every other module shares one. Setup is its own timed step with its own limit: a node or Chrome that does not come up is red as that, by name. Its test is `./script.js`.

`node spirit/testicle/run/node/script.js [<script or folder> ...]` runs every rule module whose resource is `node`, found as `../none/script.js` finds them.

- **One scratch node for the whole run**, started once before any module runs, when a module that shares it applies: its own step, reported as *"the shared scratch node comes up"*. The node testicle hands its run (`SPIRIT_MOUNT_BASE`) is taken in place of one of its own (`scratchNode({ shared: true })`).
- The modules sharing it get it as `tools.node.node`; a module with `own: true` an empty holder, so it starts its own.
- Each script handed is judged by every module it fits before the next script (its success goes out once).
- Its node is let go once the run ends, unless a module let it go first.

The test plants a module sharing the node, one with `own: true` and one of no node, and runs `main()` on a reporter it keeps, its node a stand-in:

- its node up, the setup step is green by its name; not up, red by its name, and the modules still run;
- it runs the node modules and no other;
- the sharing module gets the run's node, the own one an empty holder of its own;
- its node is let go once the run ends.

## One node and one Chrome, handed

Every general test, browser, node or none, relies only on the browser and the node provided. The app mount rules rely on the one provided node and reset it.

- Testicle judges this on every real run of the runner, for every script: *"it starts no node, browser or relay"* (spirit/app/testicle/engine/starts). The suite runs no whole runner of its own to see it again. The suite is off labNodes' list of suites allowed to start nodes.
- Red on master: the node place rules start a node of their own for a copy of the tree. This rule also retires the bullet above that a module with `own: true` gets an empty holder and starts its own.
