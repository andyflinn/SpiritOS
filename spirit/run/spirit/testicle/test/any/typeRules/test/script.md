# The type rules module

Its test is `./script.js`; the module is `../script.js`.

Its test plants a tiny script that breaks a rule and one that keeps it, so a module that passes everything is red.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- It applies to a type file under `spirit/type/` and to no script outside it.
- On a planted run, a type file whose `isValid` throws for `null` and `undefined` keeps *"for every type file, isValid throws an error for null and for undefined"*; one whose `isValid` answers `false` for `null` is red on it.
- **A module's own forbidden name is skipped, only in its own files**: on a planted git tree, a rule module that names `spirit.type.string.line` and hands it out as its forbids keeps *"no script of the tree names spirit.type.string.line or spirit.type.string.lineSelect"*; the same name in a script outside that module is red on it.

## Where a type stands

Types of intrinsic branches go under spirit/type/; types of branches that are not intrinsic go under `<branch>/type/`. Both are asserted in general tests. A branch is intrinsic when the nearest manifest.json above it says intrinsic true; a core folder with no manifest above it is intrinsic.

- *a type under a branch's own type/ folder belongs to a branch that is not intrinsic*: red for a type in the own type/ folder of an intrinsic branch.
- *a type under spirit/type/ is not used by one non-intrinsic branch alone*: a type's users are the verb files that name it, the scripts whose code names its path, and the types whose members name it, each standing for its branch; red when they are all one branch that is not intrinsic. A type nobody names keeps the rule.
- Its test plants an intrinsic app and one that is not: a type in the first's own folder is red, in the second's green; a type under spirit/type/ only the second's verb asks is red, and one asked by it and by a core verb is green.
