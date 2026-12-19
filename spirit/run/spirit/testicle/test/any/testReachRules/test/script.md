# The test reach rules module

goal/G49.27, step 2a. Its test is `./script.js`; the module is `../script.js`, the part `testReachRules` of the old -general runner of spirit/test/ moved into a rule module.

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- It applies to a production script and to no file in a test folder.
- goal/G49.75: it judges a script's requires list, what spirit/path's scriptsNamedIn reads from its code (every written full spirit path of a script), not the source text by a scan of its own. The ban: no production script names or loads a test file or a suite (spirit/path's isUnderTest); testicle's tools are no tests and stay nameable, with no exception list.
- On a planted run, a script naming a product script and a test tool keeps *"no production module names or loads a test file or a suite: its requires list holds none"*; one loading a file of its test folder through spirit.requireScript is red, and so is one only naming a suite by its written path, to run it. One reading files of its test folder by a path built from pieces keeps it: a built path is in no list.

## Its contract, as the old runner's spec said it (moved here, goal/G49.27, step 3: the runners of spirit/testicle/run/ have no part of their own)

### testReachRules (was script-sibling-testReachRules.js)

No production module loads a test file (goal/G41.30). The box: *"1) no production module loads or requires any test
file, with the exception of DEBUG.js."*

    node spirit/testicle/run/none/script.js [file]

(Today the runner of its resource, none, which runs every module of that resource; the old
script-sibling-testReachRules.js was folded into the one general test in goal/G47.1, box v94.)

**Its name is its reach** (`./TEST_SYSTEM.md`): a `-sibling-` test named after `spirit.js` (at `spirit/script.js`, beside
this test folder since goal/G43.32) judges every production module in `spirit/run/` and below. Given a file it judges
that one; given none, every tracked production `.js` file.

#### Requirements

- **A production file** is a tracked `.js` file under `spirit/run/`, not inside a `test/` folder (`spirit/test/`'s
  tools included), not vendor code (`node_modules`, CodeMirror).
- **It names no test file** (goal/G49.75 replaces the scan described before): no written full spirit path in its code
  names a file under a `test/` folder, whether it is loaded, run as its own process or only held in a constant.
  A path built from data or pieces is in no list and is not judged. Reading a file there is no dependence.
- Each call that breaks the rule is its own check, named by its file and line, quoting the box.
- **Never vacuous**: run over the whole tree, the scan must have read more than 100 production files, or it is red.

#### What its test must try to break

- A `spirit.requireScript('<script>/test/script.js')` added to a production file.
- A suite's written path held only to run it.

## Reading is allowed, depending on code is not (goal/G49.65)

Andy: *"production code can read anything."*, *"i object heavily on production code depending on any code beyond test/
paths"*.
