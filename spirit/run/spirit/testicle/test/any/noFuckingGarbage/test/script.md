# The garbage rules module

Its test is `./script.js`; the module is `../script.js`, the part `noFuckingGarbage` of the general test as a rule module.

Each module has its own test, planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red.

- A laid page or fixture of a module of the new shape (its folder's script.js) is named after the folder, <folder>-<what>.html; one named after nothing beside it is garbage.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- On a planted run, a module's `test/script.js`, its `test/script.md` beside it, keeps *"every file in a test folder matches a production file: none is garbage"*; a test named after no module beside its folder is red on it.

## The runner judging the garbage rule in a scratch tree

Missing tests are reported in one check, *every production script has its own test*, severity 0.2: red while any production script has no own test beside it, its answer naming every script missing one. Over the whole tree (handed nothing, or spirit.js) it judges every production script; handed one script, that one, by the same check. One check, not one per script. Vendored scripts are left out.

A scratch copy of the tracked files of spirit/run, in a git index of its own, with planted scripts: `spirit/zzGarbage/has.js` with `test/has.js` and its `.md`, `spirit/zzGarbage/lacks.js` with no test, and `spirit/element/codeMirror/zzVendored.js` in a vendored folder with no test. The none runner (spirit/testicle/run/none) runs there as its own process; with no environment.json its reporter reports to no node.

- This module (`../script.js`) holds the check `every production script has its own test` at severity 0.2.
- Over the whole tree, with a script missing its own test, the check is red.
- Handed spirit.js, it judges the whole tree the same.
- Handed a script with its own test, the check is green; handed one with none, it is red, under that script.

## Its contract

### noFuckingGarbage

No garbage in a test folder: every test in run:/ matches a production file, so nothing in a test folder escapes the product test system.

    node spirit/testicle/run/none/script.js [file]

The runner of its resource, none, runs every module of that resource.

**Its name is its reach** (`./TEST_SYSTEM.md`): a `-sibling-` test named after `spirit.js` (at `spirit/script.js`, beside
this test folder) judges every tracked file in a `test/` folder of `spirit/run/` and below, vendor
code left out. `testModule.js` hands it each module in its reach: handed `spirit/script.js`, or nothing, it reads
every test folder, so garbage named after no module is told once, under spirit.js; handed another module, the files of
the `test/` folder beside it named after it; handed a file in a test folder, that one.

#### Requirements

- **A test folder belongs to a module**: the folder it sits in holds a `.js` module.
- **`spirit/test/`'s tools**: run://spirit/test/ is where run://spirit/app/test/ finds its main tools, and has rules of its own. `testReport.js`, `testModule.js` and `headLessChrome.js`, as
  `testModule.js` lists them, and `TEST_SYSTEM.md` are bound there, not tests named after no module.
- **A `test/` inside a `test/` folder** holds the tests of the files beside it, `<name>.js` and its `.md`. Nothing
  else.
- **Every other test matches a production file**, directly by name or by a general rule: `test/<name>.js`, or a general test `<name>-child-*` or
  `<name>-sibling-*`, of a `<name>.js` beside the folder. A test named after no module is garbage.
- **One test file per script** (`./TEST_SYSTEM.md`): every test that applies to a script is in its one test file. A
  `test/<name>-<what>.js` or `.md` beside `test/<name>.js`'s script is red, a second test file of `<name>.js`.
- **A test and its spec together**: a `.js` has its `.md` beside it, and an `.md` its `.js`.
- **Any other file** (a laid page, a fixture) is named after a module beside the folder: `<module>-<what>.<ext>`.
- **Every production script has its own test**, run for one script or for all: one check, severity 0.2, red
  while a production script (a tracked `.js` in no `test/` folder, vendored code left out) has no `test/<name>.js` beside
  it, its answer naming every such script. Over the whole tree it judges every production script; handed one script,
  that one. Handed a file in a test folder, it is not made.
- Each garbage file is its own check, named by its path, with the reason.
- **Never vacuous**: run over the whole tree, it must have read more than 100 files, or it is red. Handed a file that
  is not in a test folder, it is red.

#### What its test must try to break

- A plain test named after no module beside the tools in `spirit/test/`.
- A test in `test/test/` of a file that is not in `test/` (`test/test/oneDoor.js`).
- A test named after no module beside its folder (a test deskMove.js in the app tree), and a
  `<what>-<more>.js` whose first word is no module beside the folder.
- A `.js` without its `.md`, an `.md` without its `.js`.
- A `test/<name>-<what>.js` of a script that has its one test file, `test/<name>.js`.
- A fixture named after no module (`provider-picker.html`, where there is no `provider.js`).

#### The three kinds of general test

- Every general test (a file in a test folder named `<file>-child-…` or `<file>-sibling-…`) is
  `<file>-<child | sibling>-<general | node | browser>.js`, its `.md` the same, and no other name: one check, severity
  0.4, naming each general test of another name.
