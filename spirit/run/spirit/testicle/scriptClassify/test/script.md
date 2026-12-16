# spirit/testicle/scriptClassify/test/script.js

The test of `spirit/testicle/scriptClassify/script.js`, the classifier, and of no other module (its contract:
`../script.md`). The classes the classifier makes are judged here; what its node side tells is `../nodeLoad/test/script.js`'s.

## How it is tried

As testicle runs it (`spirit/app/testicle/server/script.js`, launch): a process of its own, its file and the scripts as
arguments, the run folder its working folder, a message channel, nothing handed, so it boots its own scratch node and
Chrome. It runs in a lab tree (headLessChrome's `scratchTree`) holding this tree's classifier and four planted scripts
(`spirit/zzclassify/`): one that needs the node (`require`, `process`), one that needs a page (`window`), one that throws as
it loads anywhere, and one it is not handed. The tree's `spirit/state/environment.json` names a stand-in node this test
stands up, as `../../testReport/test/script.js` does: it keeps every `testicle.result`, `suite.set`
and `script.classify`; testicle's interface is read from disc, never asked of the node (goal/G49.41, goal/G49.45). No live node is touched.

## The checks

- The stand-in node and the lab tree stand up (slow: a lab tree is reset).
- The classifier handed the three scripts runs to its end (long: it boots its own scratch node and Chrome and loads each
  script twice).
- The node script: its one test, *"it loads, so it can be classified"*, reported once under it, at 0.8, passed; told
  `script.classify` once, node-only and not browser-only.
- The page script: the same, told browser-only and not node-only.
- The script that fails to load: its test reported once, at 0.8, failed; told no class.
- The node script's members, `cpus` and `pid`, are handed to testicle by the verb `exposed.set` (goal/G49.60, box v46) as exact spirit paths, `spirit.zzclassify.nodeside.cpus` and `spirit.zzclassify.nodeside.pid`, once, with the script as it was loaded: its name, the hash the node answered `script.set` with, and its size in bytes.
- The members a script exposes are read from the object the script loads to, as `spirit.requireScript` hands it back, never from its text: a script that builds its names in code, `alpha` and `beta` written nowhere in its source, has `spirit.zzclassify.builtName.alpha` and `spirit.zzclassify.builtName.beta` handed to testicle by `exposed.set`.
- The classifier writes no file, whatever the `scriptJson` switch says: the node script's `test/script.json` stays as it was planted, byte for byte. The script that fails to load gets no file and no `exposed.set`, and the page script no `exposed.set`.
- Nothing is reported, and no class told, for any script it was not handed.
- The stand-in answers `preferences` with `{preferences: {interactive, scriptJson}}`; with the switch off or on the classifier leaves the script's test json byte for byte as it was, and `exposed.set` is told the list each time it classifies (Andy, goal/G49.60: the classifier hands exposed to the database and nothing else; only publish writes the file).

## What it must catch

A browser script called node-only, or the reverse; a script that cannot load called classifyable or given a class; a
report under another script than the one judged; a script reported that was not handed. Mutated so that every script is
classified node-only, it is red on the page script and on the one that fails to load.

## Every classify leaves an exposed row (goal/G49.60)

Andy: *"you did not exclude them"*: 198 scripts had no exposed row, so publishdata left them out.

- A script that fails to load: no file and no exposed.set, as before.
- A page script: handed by exposed.set with the names its page load answered, as exact spirit paths (`spirit.zzclassify.pageSide.title`), once.
- A script that is never loaded, one under a test folder: handed with an empty list, so its row is there.
- Written after cw's code, at a2002f49a: the page test is red there and the cause is not found; the other two hold.

## A digit in a folder name is a red, 0.9 (goal/G49.60)

Andy: *"a digit in a function or folder name is 0.9"*, then, when base26 was hit: *"a function is allowed digits"*. So only a folder counts. The classifier reports a second test of its own for every script it loads: "no folder of its path is named with a digit", severity 0.9, verified when no folder of the script's path holds a digit, not verified otherwise. A member with a digit (`base64` planted) is no fault. The first test, "it loads, so it can be classified", stays one row at 0.8. Red until the classifier reports the test at all.

## A server's served verbs are exposed (goal/G49.70)

Andy: *"even servers expose functions, by implication the handlers of every verb they expose, and those had better correspond to the verb names in a predictable pattern"*. A planted server script gives appServer.serve the verbs `item.get` and `model.add`; exposed.set is told, once, the exact spirit paths `spirit.zzclassify.served.item.get` and `spirit.zzclassify.served.model.add`: the script's own path, then the verb name as written. The pattern is wsl's proposal; Andy decides it.

## One load per script, the browser rules on it (goal/G49.70)

Andy: *"i'm missing the move of tests into the classifier, elimination of unnecessary page loads"*.

- The classifier loads each script once in a page, on the mount page with the page rules' own load (pageRules' loadMount), and classifies from its report: what it hands out, its load errors, or the refusal of its loading. No bare page of its own any more.
- It then runs the browser rules of that script on that same load, its rows filed under the browser runner's name (spirit/testicle/run/browser/script.js), so testicle finds that pair judged and loads the script no second time; a browser red is that suite's verdict and never the classification's.
- Its scratch node is the shared node of those rules, named to them as the mount node.

- Each script is classified as soon as its own load on the node is done (goal/G49.70, Andy: *"yes shorten the classify"*): the node loads still run eight at a time ahead of the classifying, but the first script no longer waits for every handed script to load. The test hands one quick script and one that holds the node load until its limit (3 s), asleep (Atomics.wait), not spinning; the quick one must be told its class less than 2.5 s after the slow load began, where waiting for every load took at least 3 s (wsl measured 650 ms on the fix). Nine slow scripts made the classify run outlast its time limit, so it never said Test completed.

- One headless Chrome and one node, started before classifying, and nothing the classifier runs starts another (goal/G49.70, Andy: *"before classifying, make sure one headless browser runs, make sure a node runs with every app enabled, then run the classifier"*; *"a fucking element-test fucking starting a fucking node?????"*). Its test classifies two app elements, desk and contact, and watches every process the classifier's run starts: one Chrome (one user data folder) and one node (spirit/server/script.js without --app; the app servers that node starts are its own) are seen. Red with the form rules of before 20b133f0c, which started a node per app element (three seen). That node with every app on is not checked here: the classifier leaves testicle's server off on its node, which waits on Andy.
