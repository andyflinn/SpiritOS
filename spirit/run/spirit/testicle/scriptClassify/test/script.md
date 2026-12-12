# spirit/testicle/scriptClassify/test/script.js

The test of `spirit/testicle/scriptClassify/script.js`, the classifier, and of no other module (its contract:
`../script.md`). The classes the classifier makes are judged here; what its node side tells is `../nodeLoad/test/script.js`'s.

## How it is tried

As testicle runs it (`spirit/app/testicle/server/script.js`, launch): a process of its own, its file and the scripts as
arguments, the run folder its working folder, a message channel, nothing handed, so it boots its own scratch node and
Chrome. It runs in a lab tree (headLessChrome's `scratchTree`) holding this tree's classifier and four planted scripts
(`spirit/zzClassify/`): one that needs the node (`require`, `process`), one that needs a page (`window`), one that throws as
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
- The node script's `test/nodeSide.json` (written beside it by `scriptRecord`'s `writeRecord`) holds `fact.exposed`, the two members it exports, and `fact.scriptFile.hash`, the hash the node answered `script.set` with; the `spec` root it already held is still there (Andy, goal/G49.60 issue 2: the classifier writes this into script.json).
- The script that fails to load gets no such file, and the page script has no `fact.exposed`.
- Nothing is reported, and no class told, for any script it was not handed.
- The stand-in answers `preferences` with `{preferences: {interactive, scriptJson}}`. With `scriptJson` off the classifier leaves the script's test json byte for byte as it was; with it on it writes `fact.exposed` there (Andy, goal/G49.60: *"THERE NEEDS TO BE A CONFIGURATION SWITCH IN TESTICLE THAT NEEDS TO BE ON FOR script.json files to get touched"*).

## What it must catch

A browser script called node-only, or the reverse; a script that cannot load called classifyable or given a class; a
report under another script than the one judged; a script reported that was not handed. Mutated so that every script is
classified node-only, it is red on the page script and on the one that fails to load.
