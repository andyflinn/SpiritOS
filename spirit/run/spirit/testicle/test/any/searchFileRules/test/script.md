# The search file rules module

goal/G49.27. Its test is `./script.js`; the module is `../script.js`, its checks moved from the one general rules module (spirit/testicle/test/any/generalRules/script.js, split by topic: *"the 191 checks of today's general file are split by topic into such modules; a new standard is a new folder, not a longer file"*).

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Handed a planted `list.js`, *"its file is named by its word, never by an old search part name"* is green; handed one named by the old part name (built in the test from its parts), red.
- Every form, as a folder too (goal/G49.41; Andy: *"assert in the test that it won't happend again"*, *"\"tile\" is optional, but when used it can't be tileElement...."*): a part's word (list, row, detail, tile, table) with Element after it or element before it. Handed a script in a folder elementRow, tableElement or tileElement, *"no folder on its path is named by an old part name"* is red; in a folder tile, green. Code naming elementTable is red on *"its code names no old search part name"*. Given no file, *"no folder or file under spirit/ is named by an old part name"*, read from git, is red on a planted repository tracking a folder rowElement and green on one without.
