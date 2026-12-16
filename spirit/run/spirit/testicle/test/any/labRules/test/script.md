# The lab rules module

goal/G49.27. Its test is `./script.js`; the module is `../script.js`, its checks moved from the one general rules module (the old generalRules of spirit/testicle/test/any, split by topic: *"the 191 checks of today's general file are split by topic into such modules; a new standard is a new folder, not a longer file"*).

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Given no file, on a planted git repository whose `README/HARNESS/HUMAN_TOOLS.md` names neither, *"README/HARNESS/HUMAN_TOOLS.md names neither visualScenarios.js nor presenceShow.js"* is green; naming `presenceShow.js`, red.

## No general test can start a node or a browser (goal/G49.70)

Andy, 2026-12-16: *"general tests are not allowed to start lab nodes or browsers, even in an if (){ start shit: } block"*; on the plain word match: *"a grep of the suite for those words … that succeeds should go red."*

- No file under `spirit/testicle/test/` outside a rule's own `test/` folder holds the word `scratchNode`, `scratchTree`, `startNodeOn`, `scratchRelay`, `scratchFaceRelay`, `sharedChrome`, `renewChrome`, `chromePage`, `handOut` or `ensure`, anywhere, in code, string or pattern. The rule's own file, which lists the words, is not judged.
- The test plants a rule that only takes the node it is handed (green, its own test folder naming `scratchNode` not judged) and one that starts a browser only inside an if (red).
