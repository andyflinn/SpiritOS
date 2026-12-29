# The search rules module

Its test is `./script.js`; the module is `../script.js`.

Its test plants a tiny script that breaks the rule and one that keeps it, so a module that passes everything is red.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- On a planted run, a script that hands its search the row keeps *"it hands every search the row whole"*; one that hands it an object of fields picked by hand is red on it.

## Its contract

### searchRules

The search rule of a module, judged in its code. It runs once per file, the file its argument:

    node spirit/testicle/run/none/script.js spirit/app/desk/server/script.js

**Its name is its reach** (`./TEST_SYSTEM.md`): it judges every module in `spirit/run/` and below, a server and a page alike, with its own test or without. Given no file, it judges every module `testModule.js` gives it, each its own check, named by its path.

`spirit.js` is at `spirit/run/spirit/script.js`; `testModule.js` finds it there for the run root's test folder (`./TEST_SYSTEM.md`), so this file is a general test, run once per module it judges.

A probability search of a database table always searches the whole row of the object, as it is served through a single-row get, using `probabilityStringObjectMatch`.

#### Requirements

- **It hands every search the row whole**: in its code, comments left out, no call of `probabilityStringObjectMatch`
  hands it an object literal, `{ id, title, box }`, the fields picked on the spot. Each call that does is named by its
  line.

What a module builds by hand before the call (a `flat` copy of some fields) is not seen here; a table's own test asks
that a word in any field its get serves finds the row (`spirit/app/agent/row/test/script.md`).

#### What its test must try to break

- An object literal of picked fields handed to `probabilityStringObjectMatch`, on one line or over several.
- A comment that names such a call counted as one.
