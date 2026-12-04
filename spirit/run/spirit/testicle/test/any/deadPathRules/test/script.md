# The dead path rules module

goal/G49.42. Its test is `./script.js`; the module is `../script.js`, run by `spirit/testicle/run/none/script.js`.

Andy: *"this one i myself DO consider a mortal sin::: Docs that name what is gone"*, then *"all, fix md files and comments. go."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Given no file, it judges every tracked `.md` of the repository (the vendored libraries' own aside), each by its path in the run
  where it lies there, else in the repository: *"every path a document names stands in the repository"*, one row per document.
- A path named is one under `spirit/`, `bash/`, `lab/` or `platform/`. It stands when it is there beside the document, in the run
  folder, or from the repository's root.
- Not its documents: Andy's own notes, `andy/`, and the reports publishData writes into `platform/` (a platform folder's own
  `.md` files and `platform/README.md`), rewritten from testicle's rows at every publish.
- Not judged: Andy's quoted words, *"..."* up to the first `"*` (a quote of his may hold `\"` or a plain `"`), or a line starting `> `; a path with a placeholder or a pattern (`<name>`, `*`,
  `{a,b}`, `$VAR`); a part starting `zz` (a test's planted name); `spirit/state/`, `relay-state/`, `lab/node/` and `lab/relay/`,
  which a running node or the lab makes and git never holds; `node_modules/`, which npm makes; in a rule module's own
  `script.js` and `test/`, the names it hands out as forbids.
- The same for comments: *"every path a comment names stands in the repository"*, one row per tracked `.js` (vendored code
  aside), judging the paths in its `/* */` blocks and after its `//`. In a comment Andy is quoted `"..."`, so a double-quoted
  span there is left alone; a path in the code itself is not this rule's.

### What its test must try to break

A planted repository, a git tree: documents naming a script, a host script and a folder that stand keep the rule, as does one in
the run naming a file beside it; Andy's quotes, shapes, planted names and runtime paths are left alone; a document naming a gone
script, a gone host script, or a gone folder is red. Planted scripts: comments naming paths that stand, with an old one only in
Andy's quoted words, keep the rule, as does a gone path in code and a rule module naming its own forbidden path; a `//` comment
naming a gone script, and a `/* */` comment naming a gone folder, are red. A quote of Andy holding escaped and plain quotes
keeps the rule; a planted `andy/` note and `platform/wsl/testState.md` are not judged. A `/*` in a `//` comment, `/*` and
`*/` in strings and a template, and `//` in a regular expression and in a string keep the rule; a `//` comment after a string
holding `/*`, naming a gone script, is red.
