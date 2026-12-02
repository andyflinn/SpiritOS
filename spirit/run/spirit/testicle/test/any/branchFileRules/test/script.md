# The branch file rules module

goal/G49.27. Its test is `./script.js`; the module is `../script.js`, its checks moved from the one general rules module (spirit/testicle/test/any/generalRules/script.js, split by topic: *"the 191 checks of today's general file are split by topic into such modules; a new standard is a new folder, not a longer file"*).

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Handed a planted script that loads nothing by a branch name, *"it loads no branch file by the branch name, only by its full path"* is green; handed one calling `cacheManager('zz')`, red.
- No api.js and no data.js any more (goal/G49.41: a branch's reads are its client/script.js since G49.23, the old shape gone with G49.38): handed a planted `api.js` or `data.js`, *"its file is no api.js and no data.js"* is red; handed a `script.js`, green. Given no file, *"no branch keeps an api.js or a data.js: its reads are its client/script.js"* judges every product file.
