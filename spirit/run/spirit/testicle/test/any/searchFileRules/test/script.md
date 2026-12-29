# The search file rules module

Its test is `./script.js`; the module is `../script.js`. A new standard is a new rule module folder, not a longer file.

Each module has its own test, planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Handed a planted `list.js`, *"its file is named by its word, never by an old search part name"* is green; handed one named by the old part name (built in the test from its parts), red.
- Every form, as a folder too, so it cannot happen again: a part's word (list, row, detail, tile, table) with Element after it or element before it. The word tile is optional, but when used it is never tileElement. Handed a script in a folder elementRow, tableElement or tileElement, *"no folder on its path is named by an old part name"* is red; in a folder tile, green. Code naming elementTable is red on *"its code names no old search part name"*. Given no file, *"no folder or file under spirit/ is named by an old part name"*, read from git, is red on a planted repository tracking a folder rowElement and green on one without.
