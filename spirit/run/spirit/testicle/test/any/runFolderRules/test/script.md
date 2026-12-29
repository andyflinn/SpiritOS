# The run folder rules module

Its test is `./script.js`; the module is `../script.js`, one of the general rule modules of spirit/testicle/test/any, split by topic: a new standard is a new folder, not a longer file.

Its test plants a tiny script that breaks a rule and one that keeps it, so a module that passes everything is red.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Handed a planted script that names no old run folder, *"it names neither spirit/run/process nor run://process, in code or comment"* is green; handed one whose comment names it, red. The old name is built in the test, so it names it nowhere.
- A file that quotes test titles, a script record or one of the four published files moduleRules' `quotesTitles` names, is judged with every title of the rule modules and their tests taken out by `titlesOut`: a title naming a forbidden word is how a rule says itself; any other mention there, a stale title of a renamed test or a path in a record's facts, stays red.
