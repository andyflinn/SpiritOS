# The full path rules module

goal/G49.27. Its test is `./script.js`; the module is `../script.js`, its checks moved from the one general rules module (spirit/testicle/test/any/generalRules/script.js, split by topic: *"the 191 checks of today's general file are split by topic into such modules; a new standard is a new folder, not a longer file"*).

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Given no file, on a planted run whose `spirit/shell/face.html` loads `/spirit/script.js`, *"the face page loads the spirit object by its own path, /spirit/script.js"* is green; one that loads `/spirit.js` is red on it.
- Each whole-tree check is judged on one planted file at a time, by the judge its `test.over` is handed.
- Hole 1 (goal/G49.27; Andy accepted slashedPath, dottedPath, statePath and requireScript as the one place a name becomes a path: *"NOW EXPLAIN HOW YOU STILL WILL CHEAT!"*): a call of `spirit.slashedPath`, `dottedPath` or `statePath` handed a whole name or path keeps *"every call of spirit.slashedPath, dottedPath and statePath in product code takes one name or path held whole, never joined from pieces"*; one handed pieces (by `+`, `concat`, a template, a list joined with `/`, `path.join`/`path.resolve` of pieces) is red.
- The cheat one step away (Andy: *"your tests make bloody well sure that paths are passed in whole into those functions (and your cheat by assembling the path in another function)"*): for requireScript and the three, a name handed in is followed in its file (its assignments in its scope, a named function's calls at that parameter, a local function's returns); a helper that glues and returns, a variable glued above, a `+=`, a parameter glued at the call site are red; a field taken whole (`o.path`, `row._spiritPath`), a literal handed through a helper, an accepted call's result are green.
- Hole 4 (cw's find, agreed): the branch-path, state-path, app-path, type/script.js and requireScript-argument rules are red on every spelling of the glue: a list joined with `/`, `String.concat`, a template literal with `${...}` after the prefix or before `script.js`, `path.resolve` of pieces, as on `+`.
