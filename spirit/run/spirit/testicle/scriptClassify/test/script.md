# spirit/testicle/scriptClassify/test/script.js

The test of `spirit/testicle/scriptClassify/script.js`, the classifier, and of no other module (its contract:
`../script.md`). The classes the classifier makes are judged here; what its node side tells is `../nodeLoad/test/script.js`'s.

## How it is tried

Inside the test, on the provided node and browser (Andy, 2026-12-22: *"EVERY TEST USES THE FUCKING PROVIDED NODE AND BROWSER"*; *"WHY THE FUCK WOULD A FUCKING ELEMENT TEST NEED TO START ANY MOTHERFUCKING PROCESS??????"*): the suite calls the classifier's `main(scripts, { test, run, testicle })` through `spirit/testicle/called`, which judges its checks one at a time and keeps each verdict. The scripts are planted in the provided node's tree (`spirit/zzclassify/`, through the planter), handed to it as `run`; a stand-in object handed as `testicle` keeps every `script.set` and `exposed.set` and answers `script.set` with the hash `abc123`. No process is started, no lab tree taken, no live testicle told. A new run of the classifier starts only once the one before it has ended, and each check waits for one verdict, so the suite gives a result well within every second.

## The checks

- The scripts are planted in the provided node's tree, and the classifier called on them gives its first verdict; it ends by itself.
- The node script: its one test, *"it loads, so it can be classified"*, reported once under it, at 0.8, passed; told
  `script.classify` once, node-only and not browser-only.
- The page script: the same, told browser-only and not node-only.
- A script whose page load fails on a name only the node has (require, process, Buffer, setImmediate and the like) is node-only and is filed by its node load: setImmediate called as it loads is such a name (goal/G49.75: spirit/fs/dataset went unfiled once it stopped failing on require).
- The script that fails to load: its test reported once, at 0.8, failed; told no class.
- The node script's members, `cpus` and `pid`, are handed to testicle by the verb `exposed.set` (goal/G49.60, box v46) as exact spirit paths, `spirit.zzclassify.nodeside.cpus` and `spirit.zzclassify.nodeside.pid`, once, with the script as it was loaded: its name, the hash the node answered `script.set` with, and its size in bytes.
- The members a script exposes are read from the object the script loads to, as `spirit.requireScript` hands it back, never from its text: a script that builds its names in code, `alpha` and `beta` written nowhere in its source, has `spirit.zzclassify.builtName.alpha` and `spirit.zzclassify.builtName.beta` handed to testicle by `exposed.set`.
- The classifier writes no file, whatever the `scriptJson` switch says: the node script's `test/script.json` stays as it was planted, byte for byte. The script that fails to load gets no file and no `exposed.set`, and the page script no `exposed.set`.
- Nothing is reported, and no class told, for any script it was not handed.
- The node script classified a second time leaves its test json byte for byte as it was, and `exposed.set` is told the list again (Andy, goal/G49.60: the classifier hands exposed to the database and nothing else; only publish writes the file). The classifier never reads testicle's `scriptJson` switch.

## What it must catch

A browser script called node-only, or the reverse; a script that cannot load called classifyable or given a class; a
report under another script than the one judged; a script reported that was not handed. Mutated so that every script is
classified node-only, it is red on the page script and on the one that fails to load.

## Every classify leaves an exposed row (goal/G49.60)

Andy: *"you did not exclude them"*: 198 scripts had no exposed row, so publishdata left them out.

- A script that fails to load: no file and no exposed.set, as before.
- A page script: handed by exposed.set with the names its page load answered, as exact spirit paths (`spirit.zzclassify.pageSide.title`), once.
- A script that is never loaded, spirit/server/script.js or one under a test folder (the general rule modules): handed with the keys of its top `module.exports = { ... }`, read from its text without running it, so the exposed-names rule can judge a use of it (goal/G49.75: every product script filed); keys of objects nested in a value are not its own.
- Written after cw's code, at a2002f49a: the page test is red there and the cause is not found; the other two hold.

## A digit in a folder name is a red, 0.9 (goal/G49.60)

Andy: *"a digit in a function or folder name is 0.9"*, then, when base26 was hit: *"a function is allowed digits"*. So only a folder counts. The classifier reports a second test of its own for every script it loads: "no folder of its path is named with a digit", severity 0.9, verified when no folder of the script's path holds a digit, not verified otherwise. A member with a digit (`base64` planted) is no fault. The first test, "it loads, so it can be classified", stays one row at 0.8. Red until the classifier reports the test at all.

## A server's served verbs are exposed (goal/G49.70)

Andy: *"even servers expose functions, by implication the handlers of every verb they expose, and those had better correspond to the verb names in a predictable pattern"*. A planted server script gives appServer.serve the verbs `item.get` and `model.add`; exposed.set is told, once, the exact spirit paths `spirit.zzclassify.served.item.get` and `spirit.zzclassify.served.model.add`: the script's own path, then the verb name as written. The pattern is wsl's proposal; Andy decides it.

## One load per script, the browser rules on it (goal/G49.70)

Andy: *"i'm missing the move of tests into the classifier, elimination of unnecessary page loads"*.

- The classifier loads each script once in a page, on the mount page with the load the page rules use too (spirit/testicle/pageMount's loadMount; a production script loads no test file, and the page rules are one), and classifies from its report: what it hands out, its load errors, or the refusal of its loading. No bare page of its own any more.
- A script's requires are the scripts of the tree its own code names by a written string, as spirit/path's scriptsNamedIn reads them, a relative one resolved, test files kept; not what its node load or page load pulled in (goal/G49.75: what a load pulls in holds what those scripts require in turn, and the page counted every script of a shared page). A browser-only script, a node-only one and one for both have their requires alike, from their code.
- It runs no browser rules (Andy, 2026-12-17: *"the classifier then should classify, update dependency and exposed tables and then be done"*, *"it's generic checks move back to the general browser suite, where the same rules (provided browser and node only) apply"*; this takes back his *"the move of tests into the classifier"* of 2026-12-16). They held each element script 15 s on Windows and reported in one clump; the browser general suite runs them now, check by check.
- Its scratch node is the shared node of those rules, named to them as the mount node.

- Each script is classified as soon as its own load on the node is done (goal/G49.70, Andy: *"yes shorten the classify"*): the node loads run one at a time, each just before its script is classified, never ahead and never side by side (goal/G49.75; Andy, 2026-12-22: *"ONE. MOTHERFUCKING. CLASSIFICATATION. AT. ONCE."*), so the first script never waits for every handed script to load. The test hands one quick script and then one that holds its node load 400 ms, asleep (Atomics.wait), not spinning; the quick one must be told its class before the slow load ends. Nine slow scripts made the classify run outlast its time limit, so it never said Test completed.

- The classifier loads one script at a time (goal/G49.75, Andy, 2026-12-22: *"YOU FUCKKING ASSERT NOW THAT ONLY ONE FUCKING TEST OR CLASSIFICATION RUNS AT ONCE"*). The test hands two scripts that each hold their node load 300 ms and mark its start and end; each is told its class, and the second starts only after the first has ended.

- No run of the classifier in this suite starts a node or a Chrome: every start asked of the job system while it runs is written down (`spirit/testicle/called`'s watchStarts), and none starts `spirit/server/script.js` or a headless Chrome. It classifies two app elements, desk and contact, and each is told a class.

## Leaving the provided node's tree as found (goal/G49.74)

Andy: *"my checkouts must be left alone by their testicle runs."* Every file the suite writes into the provided node's tree goes through the planter (`spirit/testicle/planter`): the planted scripts and the kept record. At its end `spirit/zzclassify/` is gone; the last check asserts it.
