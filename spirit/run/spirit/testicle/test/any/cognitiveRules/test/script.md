# The cognitive rules module

goal/G49.58. Its test is `./script.js`; the module is `../script.js`, run by `spirit/testicle/run/none/script.js`.

Andy: *"i prefer a "script.json" so sit next to a script.md and it (test) script.js, where a cognitive batch job can file a complaint that one general test "the documentation is up to date and true" that checks { "staleDocumentation":"" } in script.json and if staleDocumentation is empty or missing, or the file is missing, then it's green, otherwise red"*, and *"other cognitive assertions will receive their own field in script.json with a general test that checks that field"*, and *"every type of complaint has only two arguments: 1) the field name in script.json 2) the test description"*.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks, fields }`: resource `none`, own `false`.
- `fields` is the whole of it: a list of `{ field, title }`, the name of the field in `script.json` and the words of the test. Its first entry is `staleDocumentation` with the title *"the documentation is up to date and true"*. A new kind of cognitive complaint is one more entry, and nothing else.
- `checks(scriptPath, tools, list)` says one test for each entry of the list handed (the module's own `fields` by default), under *"cognitive: "* and the entry's title.
- Given a script, it judges the `test/script.json` beside its `test/script.md` and test `script.js` (Andy, 2026-12-08 21:46: *"a file test/script.json beside the existing test/script.md"*), never one beside the production script itself: green when the file is not there, holds no such field, or the field is empty; red, showing the complaint, when the field holds one.
- Given no script, every `test/script.json` the repository tracks, one row under each script whose field holds a complaint.
- It reads files and nothing else. Nothing is red until a complaint is filed.

### What its test must try to break

A planted tree, a git repository: a script whose `test/script.json` holds a complaint is red; one whose field is empty, one whose `script.json` holds other fields only, and one with no `test/script.json` are green; a `script.json` beside the production script is not read; the `script.json` of another script does not make this script red; with no script handed, one complaint anywhere is red; a second field in the list gets its own test under its own title.
