# The element home rules module

goal/G49.27. Its test is `./script.js`; the module is `../script.js`, its checks moved from the one general rules module (the old generalRules of spirit/testicle/test/any, split by topic: *"the 191 checks of today's general file are split by topic into such modules; a new standard is a new folder, not a longer file"*).

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Handed a planted script that names no old element home, *"it names no shell/js"* is green; handed one whose comment names it, red. The old name is built in the test.

## Where an element stands (goal/G49.70)

Andy, 2026-12-17: *"I ASKED for non-intrinsice types and elements to have their locations asserted, same for intrinsic!!!"*. A branch is intrinsic when the nearest manifest.json above it says intrinsic true; a core folder with no manifest is intrinsic. An app's face, its element/script.js, stands in its own folder either way.

- *an element in a branch's own element/ folder, its face apart, belongs to a branch that is not intrinsic*: red for any other element in an intrinsic branch's own folder.
- *an element under spirit/element/ is not used by one non-intrinsic branch alone*: its users are the scripts whose code names its path, each standing for its branch; red when they are all one branch that is not intrinsic.
- Its test plants an intrinsic app and one that is not: an element of its own beside the first's face is red, beside the second's green; an element under spirit/element/ only the second names is red, and one the second and a core script name is green.
- *no code, test or document names shell/js* judges a file that quotes test titles, a script record or one of the four published files moduleRules' `quotesTitles` names, with every title of the rule modules and their tests taken out by `titlesOut`, and a rule module's own forbidden names blanked in its own test folder as everywhere, with every form of the old element path in this rule's own files (its record's notes may write `'shell','js'`, which is no forbidden name): any other mention there stays red.
