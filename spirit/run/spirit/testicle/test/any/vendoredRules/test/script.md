# The vendored rules module

goal/G49.27. Its test is `./script.js`; the module is `../script.js`, its checks moved from the one general rules module (the old generalRules of spirit/testicle/test/any, split by topic: *"the 191 checks of today's general file are split by topic into such modules; a new standard is a new folder, not a longer file"*).

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Handed a planted script that names no old library place, *"it names no spirit/run/node_modules"* is green; handed one whose comment names it, red. The old name is built in the test.
- A file that quotes test titles, a script record or one of the four published files moduleRules' `quotesTitles` names, is judged with every title of the rule modules and their tests taken out by `titlesOut`: a title naming the old library place is how a rule says itself; any other mention there stays red. The fs/server test's record is on purpose, as its script and document are.
