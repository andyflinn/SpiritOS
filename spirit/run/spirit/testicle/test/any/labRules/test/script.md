# The lab rules module

goal/G49.27. Its test is `./script.js`; the module is `../script.js`, its checks moved from the one general rules module (the old generalRules of spirit/testicle/test/any, split by topic: *"the 191 checks of today's general file are split by topic into such modules; a new standard is a new folder, not a longer file"*).

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Given no file, on a planted git repository with a `README.md` and no `README/` folder, *"repo://README/ holds no tracked file"* is green; tracking `README/HARNESS/HUMAN_TOOLS.md`, red. Andy, 2026-12-22 (goal/G49.75): *"get rid of all off repo://README/"*.

## No general test can start a node or a browser (goal/G49.70)

Andy, 2026-12-16: *"general tests are not allowed to start lab nodes or browsers, even in an if (){ start shit: } block"*; on the plain word match: *"a grep of the suite for those words … that succeeds should go red."*

- No file under `spirit/testicle/test/` outside a rule's own `test/` folder holds the word `scratchNode`, `scratchTree`, `startNodeOn`, `scratchRelay`, `scratchFaceRelay`, `sharedChrome`, `renewChrome`, `chromePage`, `handOut` or `ensure`, anywhere, in code, string or pattern. The rule's own file, which lists the words, is not judged.
- The test plants a rule that only takes the node it is handed (green, its own test folder naming `scratchNode` not judged) and one that starts a browser only inside an if (red).

## No suite can start a node or a browser, but the named exceptions (goal/G49.70)

Andy, 2026-12-16: *"and all suites except the relay suites are scanned for forbidden labFunctions."*; on the exceptions cw named (relay suites, publishdata, the lab tool's own suites): *"agreed to set of excptions."*

- No `.js` file in a `test/` folder holds one of the same words, anywhere in it, but these, left out by path (the list is `STARTS_ALLOWED` of spirit/testicle/labNodes, which testicle's engine reads too, plus this rule's own suite):
  - the relay suites, which need two ends: `spirit/contact/faceHome`, `spirit/contact/server`, `spirit/element/search/contact/detail`, `spirit/element/search/contact/row`, `spirit/element/search/icon/list`, `spirit/peer/server`, `spirit/relay/processor`, `spirit/relay/server`, `spirit/relay`;
  - publishdata, which needs all lab nodes: `spirit/app/testicle/job/publishdata/`;
  - the lab tool's own suites, which test the starting itself: `spirit/testicle/headLessChrome`, `spirit/app/testicle/job/headlessbrowser`, `spirit/testicle/labNodes`, the runners' own test folders `spirit/testicle/run/<kind>/test/` (never the runner suites, general tests: Andy, 2026-12-23, *"the exemptions granted for the one-browser-one-node rule are obviously meant for scripts own suites, NOT for general tests."*), and the classifier `spirit/testicle/scriptClassify`, which starts the one node and browser of its run;
  - this rule's own suite, which plants the words.
- Red on the day it came in for 139 suites: the work list, split between wsl (`spirit/app/`, `spirit/testicle/`) and cw (the rest).
- The test plants, in a tree of its own, a relay suite that starts a relay and a suite naming none of the words (green), and a suite that starts its own node only inside an if (red).
- The top-level suite, `spirit/test/script.js`, is read like every other: the file pattern required a folder before `test/` and so skipped it (goal/G49.75; Andy, 2026-12-22: *"ALL suites must use the one browser, one node, EXCEPTIONS ALREADY NAMED ... ASSERTED NOW!!!!!!"*). The test plants that suite starting a node of its own: red.
