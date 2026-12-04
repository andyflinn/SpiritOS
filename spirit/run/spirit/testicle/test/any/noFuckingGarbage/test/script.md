# The garbage rules module

goal/G49.27, step 2a. Its test is `./script.js`; the module is `../script.js`, the part `noFuckingGarbage` of the old -general runner of spirit/test/ moved into a rule module.

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

- A laid page or fixture of a module of the new shape (its folder's script.js) is named after the folder, <folder>-<what>.html; one named after nothing beside it is garbage.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- On a planted run, a module's `test/script.js`, its `test/script.md` beside it, keeps *"every file in a test folder matches a production file: none is garbage"*; a test named after no module beside its folder is red on it.

## The runner judging the garbage rule in a scratch tree

goal/G47.1, the cycle "missing tests reported"; folded here from the old spirit-sibling-general test of spirit/test (goal/G49.27: one test file per module). The box: *"script-sibling-noFuckingGarbage also reports missing tests, in one check, "every production script has its own test", severity 0.2: red while any production script has no own test, test/<name>.js beside it, its answer naming every script missing one. Over the whole tree (handed nothing, or spirit.js) it judges every production script; handed one script, that one, by the same check. One check, not one per script"*, and *"Vendored scripts are left out of the check"*.

A scratch copy of the tracked files of spirit/run, in a git index of its own, with planted scripts: `spirit/zzGarbage/has.js` with `test/has.js` and its `.md`, `spirit/zzGarbage/lacks.js` with no test, and `spirit/element/codeMirror/zzVendored.js` in a vendored folder with no test. the old -general runner of spirit/test/ runs there as its own process; with no environment.json its reporter reports to no node.

- This module (`../script.js`) holds the check `every production script has its own test` at severity 0.2.
- Over the whole tree, with a script missing its own test, the check is red.
- Handed spirit.js, it judges the whole tree the same.
- Handed a script with its own test, the check is green; handed one with none, it is red, under that script.

## Its contract, as the old runner's spec said it (moved here, goal/G49.27, step 3: the runners of spirit/testicle/run/ have no part of their own)

### noFuckingGarbage (was script-sibling-noFuckingGarbage.js)

No garbage in a test folder (goal/G43.27). Andy: *"fucking wsl now is starting to motherfucking put tests into the run:/
folder that are NOT bound by the fucking product test system: A NEW FUCKING WAY TO INTRODUCE GARBAGE AND STALE
SHIT!!!!!!!!!!!!!!!!!"*, *"wsl: add a general test: script-sibling-noFuckingGarbage tests.... thing..."*, and *"wsl:
every test in run:/ MUST MATCH a production file."*

    node spirit/testicle/run/none/script.js [file]

(Today the runner of its resource, none, which runs every module of that resource; the old
script-sibling-noFuckingGarbage.js was folded into the one general test in goal/G47.1, box v94.)

**Its name is its reach** (`./TEST_SYSTEM.md`): a `-sibling-` test named after `spirit.js` (at `spirit/script.js`, beside
this test folder since goal/G43.32) judges every tracked file in a `test/` folder of `spirit/run/` and below, vendor
code left out. `testModule.js` hands it each module in its reach: handed `spirit/script.js`, or nothing, it reads
every test folder, so garbage named after no module is told once, under spirit.js; handed another module, the files of
the `test/` folder beside it named after it; handed a file in a test folder, that one.

#### Requirements

- **A test folder belongs to a module**: the folder it sits in holds a `.js` module.
- **`spirit/test/`'s tools** (goal/G43.32, Q2; Andy: *"We need special rules for run://spirit/test/  it will be where
  run://spirit/app/test/ finds it's main tools."*): `testReport.js`, `testModule.js` and `headLessChrome.js`, as
  `testModule.js` lists them, and `TEST_SYSTEM.md` are bound there, not tests named after no module.
- **A `test/` inside a `test/` folder** holds the tests of the files beside it, `<name>.js` and its `.md`. Nothing
  else.
- **Every other test matches a production file** (Andy: *"every test must be directly (by name) or indirectly (by
  general rule) be associated with a production file"*): `test/<name>.js`, or a general test `<name>-child-*` or
  `<name>-sibling-*`, of a `<name>.js` beside the folder. A test named after no module is garbage.
- **One test file per script** (goal/G45.1, `./TEST_SYSTEM.md`; Andy: *"there is ONE FUCKING test file in the test folder
  per script file, and every fucking test that applies to that file must be inserted in the that one file"*): a
  `test/<name>-<what>.js` or `.md` beside `test/<name>.js`'s script is red, a second test file of `<name>.js`.
- **A test and its spec together**: a `.js` has its `.md` beside it, and an `.md` its `.js`.
- **Any other file** (a laid page, a fixture) is named after a module beside the folder: `<module>-<what>.<ext>`.
- **Every production script has its own test** (goal/G47.1; Andy: *"script-sibling-noFuckingGarbage should also report
  missing tests, and of course run for a specified script file, or all script files"*, *"damn right, every missing
  script-companion-suite is a red at 0.2"*, *"it is ok to exclude the vendored scripts."*): one check, severity 0.2, red
  while a production script (a tracked `.js` in no `test/` folder, vendored code left out) has no `test/<name>.js` beside
  it, its answer naming every such script. Over the whole tree it judges every production script; handed one script,
  that one. Handed a file in a test folder, it is not made.
- Each garbage file is its own check, named by its path, with the reason.
- **Never vacuous**: run over the whole tree, it must have read more than 100 files, or it is red. Handed a file that
  is not in a test folder, it is red.

#### What its test must try to break

- A plain test named after no module beside the tools in `spirit/test/`.
- A test in `test/test/` of a file that is not in `test/` (`test/test/oneDoor.js`, before goal/G43.27 deleted it).
- A test named after no module beside its folder (the app tree's test deskMove.js, before goal/G43.27 renamed it), and a
  `<what>-<more>.js` whose first word is no module beside the folder.
- A `.js` without its `.md`, an `.md` without its `.js`.
- A `test/<name>-<what>.js` of a script that has its one test file, `test/<name>.js`.
- A fixture named after no module (`provider-picker.html`, where there is no `provider.js`).

#### The three kinds of general test (goal/G47.1, box v94, 2)

- Every general test (a file in a test folder named `<file>-child-…` or `<file>-sibling-…`) is
  `<file>-<child | sibling>-<general | node | browser>.js`, its `.md` the same, and no other name: one check, severity
  0.4, naming each general test of another name.
