# The branch file rules module

Its test is `./script.js`; the module is `../script.js`, one of the general rule modules, split by topic: a new standard is a new folder, not a longer file.

Its test plants a tiny script that breaks a rule and one that keeps it, so a module that passes everything is red.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Handed a planted script that loads nothing by a branch name, *"it loads no branch file by the branch name, only by its full path"* is green; handed one calling `cacheManager('zz')`, red.
- A branch has no api.js and no data.js: its reads are its client/script.js. Handed a planted `api.js` or `data.js`, *"its file is no api.js and no data.js"* is red; handed a `script.js`, green. Given no file, *"no branch keeps an api.js or a data.js: its reads are its client/script.js"* judges every product file.
