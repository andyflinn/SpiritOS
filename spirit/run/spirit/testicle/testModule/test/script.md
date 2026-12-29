# The general rules judge the product modules

Its test is `./script.js`: `testsFor()` of `../script.js` on this tree, read only, for `spirit/peer/door/script.js`, a product module under `spirit/run/spirit/` with its own test.

The general rules judge no module by being named in it: testModule looks for the module itself.

## Requirements

- **One runner per resource**, which starts it once and runs every module
  needing it: the general tests of the whole tree are `spirit/testicle/run/none/script.js`, `node/script.js` and
  `browser/script.js`, and `spirit/test/` holds no general test. On the blast radius of a product module under
  `spirit/run/spirit/`, each is listed once with that module as the file it judges.
- On the whole list (`testsFor('')`), each of those general rule tests judges modules, that module among them.
- **No opting in**: every general test takes in every applicable file by itself. On a planted tree of
  its own, a general test judges every module in its reach, one with no test of its own among them, on the whole list and
  on that module's blast radius.
- **The tools of the test system**: `spirit/testicle/testReport/`, `testModule/` and `headLessChrome/` are tools, not tests: no entry of the whole list is one of them, and none is judged as a module; their own tests at `spirit/testicle/<name>/test/script.js` are listed.
- **One test file per script** (`../../../test/TEST_SYSTEM.md`): on a planted tree of its own, a script's
  `./test/<name>.js` runs with it and with the scripts below it, and no `./test/<name>-<what>.js` is read, on its own
  script or below it.
- **The branch rules judge a script's branch from the script** (their module
  `spirit/testicle/test/any/branchRules/script.js`, run by the node runner): no entry of the whole list hands a general test a
  branch folder, those `branchesOf()` finds and those `spirit.isBranchPath` takes (some must be found; no count is written); on `spirit/app/desk/server/script.js`'s blast radius the node runner judges
  `desk.js` itself.
- **The special general tests**: `spirit/testicle/scriptClassify/script.js` is listed as no test and handed no
  module; testicle runs it itself.

## No old format, no old branch shape

On a root of its own, `branchesOf()` finds a branch by its `script.js` and `client/script.js` and an app by its `manifest.json`,
and neither a folder of the old branch shape (`api.js` and `data.js`) nor one of the old app format (its own `<name>.json`).
