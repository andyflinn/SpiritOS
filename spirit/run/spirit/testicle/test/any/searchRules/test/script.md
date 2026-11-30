# The search rules module

goal/G49.27, step 2a. Its test is `./script.js`; the module is `../script.js`, the part `searchRules` of the old -general runner of spirit/test/ moved into a rule module.

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- On a planted run, a script that hands its search the row keeps *"it hands every search the row whole"*; one that hands it an object of fields picked by hand is red on it.

## Its contract, as the old runner's spec said it (moved here, goal/G49.27, step 3: the runners of spirit/testicle/run/ have no part of their own)

### searchRules (was script-sibling-searchRules.js)

The search rule of a module (goal/G41.28), judged in its code. It runs once per file, the file its argument, as
`./script-sibling-generalRules.js` does:

    node spirit/test/script-sibling-searchRules.js spirit/app/desk/server/script.js

**Its name is its reach** (`./TEST_SYSTEM.md`): a `-sibling-` test beside `spirit.js` judges every module in
`spirit/run/` and below, a server and a page alike, with its own test or without (goal/G47.1). Given no file, it judges every module
`testModule.js` gives it, each its own check, named by its path.

`spirit.js` has been at `spirit/run/spirit/script.js` since goal/G43.18; `testModule.js` finds it there for the run
root's test folder (`./TEST_SYSTEM.md`), so this file is a general test, run once per module it judges.

Andy, box v15: *"the ServerSide of probability Search is NOT searching the whole row of the object."*, *"a probability
search of a dataBase table must ALWAYS search the whole bloody ROW, as it is served through a single-row "get", using
a probabilityStringObjectMatch."*

#### Requirements

- **It hands every search the row whole**: in its code, comments left out, no call of `probabilityStringObjectMatch`
  hands it an object literal, `{ id, title, box }`, the fields picked on the spot. Each call that does is named by its
  line.

What a module builds by hand before the call (a `flat` copy of some fields) is not seen here; a table's own test asks
that a word in any field its get serves finds the row (`spirit/app/agent/row/test/script.md`).

#### What its test must try to break

- An object literal of picked fields handed to `probabilityStringObjectMatch`, on one line or over several.
- A comment that names such a call counted as one.
