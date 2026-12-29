# spirit/app/testicle/job/publishdata/scriptRecord/script.js — its own test

The record of one script, test/script.json: three root members, the serialized and published version of everything known about a script; `fact` enumerates all its facts. The module's two functions: `factOf(db, script, run)` builds fact from testicle's database and the files, `writeRecord(run, script, parts)` merges the parts it is given into the script's `test/script.json`. A scratch run root holds planted files and a planted testicle.db; nothing of the real tree is read or written.

## factOf

- Given an open database and the run root, it gives the fact of one script: scriptFile, reds, browser, node, requires, requiredBy, testFile, tests and generalTests (exposed is written into script.json by the classifier, never built here).
- scriptFile names the script and carries its size in bytes, and nothing else: script.json holds no hash at all.
- reds is the number of its current red tests, whichever suite holds them.
- A script that loads on node only has node true and browser false, one that loads in a page only the reverse, one that loads in both has both true.
- requires lists what the script requires, requiredBy the scripts that require it; a script with neither has both lists empty.
- testFile carries the size in bytes of the script's own test, and nothing else.
- tests holds the own suite's current tests, each with title, green and severity; a test no longer current is left out.
- generalTests holds one entry per general suite that judges the script, never the own one; each carries its name and size, and its tests in the same form, and nothing else; a script with none has an empty list.

## writeRecord

- It writes spec, fact and gaps as the three roots of the script's test json, `<folder>/test/<name>.json`.
- Given only some parts, it leaves the others already there as they are.
- Given a fact with some keys, it keeps the other keys of the fact already there (the classifier's exposed beside publishdata's rest) and replaces only the keys given.
- It leaves any other root of the file as it is.
- It creates the file for a script that has none, with only the parts given.
- It writes nothing when the bytes would be the same, and writes again when a part has changed.

## writeAll: publishdata files every script's fact

`writeAll(dbFile, run, out)` is what publishdata calls once it holds its copy of testicle's database: it opens it read-only and files `factOf` for every script with `writeRecord`, into `out` laid out like the run root, so the checkout is never written.

- It answers `{written, left}`: the scripts it wrote, and those it left out.
- A deleted script, and a script still flagged `reClassify` (its facts would be stale), get no file; `left` counts the flagged ones.
- The fact it files is what `factOf` gives against `run`.
- Run again on the same database it writes none (`written` 0).

## The root is cognitive

The three roots of the file are `spec`, `fact` and `cognitive`, one object. `writeRecord` takes the parts `spec`, `fact` and `cognitive`, keeps what the others hold, and writes no `gaps` root: a part named `gaps` is no part of the file.

## The file is one scriptJson

`writeRecord` writes only a file that `spirit.type.object.scriptJson` accepts: a part that is no doc (`spec`), no scriptFact (`fact`, merged onto the fact already held) or no judgement (`cognitive`) writes nothing and leaves the file as it was, whether the refusal is a throw or an answer. A file that would hold a root the type does not hold is refused too. A bad part for a script with no file creates no file.

The fixtures `FACT` and `GAPS` are whole, valid parts. A foreign root (`documentationJudged`) is refused as above, because the whole file is one type.

## The use case: link integrity

The script.json file is a property of the test system, which must ensure the integrity of the links in a spec when publishdata writes it. writeRecord judges the whole merged file by scriptJson.isValid, and so the spec by the doc type.

- A spec whose links all reach a section of it (the root segment alone, the root segment and a section segment) is written as given.
- A spec with a dead link, a dead link deep down or a relative link is refused and the file stays as it was; for a script with no file, none is created.
- A fact written over a file whose spec already holds a dead link is refused too: the whole file is judged.
- The specs of these tests hold segments, as the doc type asks. The prefill of the spec by publishdata is not judged here.

## The first cut of the spec

The first cut is the titles and the outline of the doc, and the rest of the file.

- `specOf(markdown, script)` answers the doc of a script.md; with no heading, or no markdown at all, the root alone (the lack of an md file never stops an outline), its title the last folder: the root segment is the last folder of the script, lower case letters only; its title the first heading; each lower heading a section of the nearest heading above it; a section's title the heading cut to 64 bytes; its segment the first three words, letters only, lower case; the same segment under one parent: the first keeps it, the next ones get a, b. Every paragraph is a non-empty paragraph; the whole is a valid `spirit.type.object.doc`.
- `writeAll` files that spec in `out` beside the fact, from the `test/<name>.md` next to the script in the run root: a script with no markdown gets the root alone; a spec already in `out` that is a valid doc stays as it is; one that is no valid doc, an old spec with no segment, is made again.
- Mutations it must catch: a valid spec overwritten; no letter for a same segment; a title not cut; every heading flat under the root.

A name in requires or requiredBy is listed only while its file stands on the disc as written: a dependency row of a script since gone or renamed, such as the push-origin app's folder under its old mixed-case name, is left out of both lists, so old names in a record never turn the tree-wide name rules red.

A record whose own script is gone leaves the tree with the next publish, so no record of a gone script stays red as garbage: the publish removes every test/<name>.json under spirit/run whose <name>.js is not in the tree it builds on. Only the owner's node publishes, so only it removes.
