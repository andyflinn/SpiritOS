# The test reach rules module

Its test is `./script.js`; the module is `../script.js`.

Its test plants a tiny script that breaks a rule and one that keeps it, so a module that passes everything is red.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- It applies to a production script and to no file in a test folder.
- It judges a script's requires list, what spirit/path's scriptsNamedIn reads from its code (every written full spirit path of a script), not the source text by a scan of its own. The ban: no production script names or loads a test file or a suite (spirit/path's isUnderTest); testicle's tools are no tests and stay nameable, with no exception list.
- On a planted run, a script naming a product script and a test tool keeps *"no production module names or loads a test file or a suite: its requires list holds none"*; one loading a file of its test folder through spirit.requireScript is red, and so is one only naming a suite by its written path, to run it. One reading files of its test folder by a path built from pieces keeps it: a built path is in no list.

## Its contract

### testReachRules

No production module loads or requires a test file.

    node spirit/testicle/run/none/script.js [file]

It runs in the runner of its resource, none, which runs every module of that resource.

**Its name is its reach** (`./TEST_SYSTEM.md`): named after `spirit.js` (at `spirit/script.js`, beside
this test folder), it judges every production module in `spirit/run/` and below. Given a file it judges
that one; given none, every tracked production `.js` file.

#### Requirements

- **A production file** is a tracked `.js` file under `spirit/run/`, not inside a `test/` folder (`spirit/test/`'s
  tools included), not vendor code (`node_modules`, CodeMirror).
- **It names no test file**: no written full spirit path in its code
  names a file under a `test/` folder, whether it is loaded, run as its own process or only held in a constant.
  A path built from data or pieces is in no list and is not judged. Reading a file there is no dependence.
- Each call that breaks the rule is its own check, named by its file and line, quoting the rule.
- **Never vacuous**: run over the whole tree, the scan must have read more than 100 production files, or it is red.

#### What its test must try to break

- A `spirit.requireScript('<script>/test/script.js')` added to a production file.
- A suite's written path held only to run it.

## Reading is allowed, depending on code is not

Production code may read any file. It depends on no code under a test/ path.
