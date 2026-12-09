# The date column rules module

goal/G49.59, box v21, *"(2) a table column that holds a time is INTEGER"*. Its test is `./script.js`; the module is `../script.js`.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- On a planted run, a script whose CREATE TABLE has `at INTEGER` keeps *"every table column that holds a time is INTEGER"*; one with `at TEXT` is red on it; a column that names a length of time (`timeoutMs TEXT`) is no time and is left out.

## What its test must try to break

A TEXT time column; a statement split over concatenated strings; a duration taken for a moment.

## No time typed text in a column list (Andy, 2026-12-09 13:44)

- A table made from a name to type map or from name and type pairs names its time columns as numbers: *"no column list types a time as text"*. `at: 'text'` and `['claimedAt', 'TEXT ...']` are red, `at: 'int'` and `INTEGER` keep it.
