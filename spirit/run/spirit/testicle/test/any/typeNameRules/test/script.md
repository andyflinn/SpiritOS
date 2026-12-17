# The type name rules module

goal/G49.27. Its test is `./script.js`; the module is `../script.js`, its checks moved from the one general rules module (the old generalRules module, split by topic: *"the 191 checks of today's general file are split by topic into such modules; a new standard is a new folder, not a longer file"*).

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Given no file, on a planted git tree of three branches (`script.js` and `client/script.js` each) whose every verb argument is a type script by its path, *"every argument of every branch's verbs is a type script by its path"* is green; with one argument `text?` it is red.
- A branch's verbs map a verb to one request type, its path, since every request is one spirit type: such a verb keeps the rule when that type file is there and each of its members is a type script by its path; a verb naming a type file that is not there is red.
