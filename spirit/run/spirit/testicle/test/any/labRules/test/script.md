# The lab rules module

Its test is `./script.js`; the module is `../script.js`. A new standard is a new rule module folder, not a longer file.

Each module has its own test, planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Given no file, on a planted git repository with a `README.md` and no `README/` folder, *"repo://README/ holds no tracked file"* is green; tracking `README/HARNESS/HUMAN_TOOLS.md`, red.

## No general test can start a node or a browser

General tests may not start lab nodes or browsers, not even inside an if block. A plain word match over the rule files that finds one of the words is red.

- No file under `spirit/testicle/test/` outside a rule's own `test/` folder holds the word `scratchNode`, `scratchTree`, `startNodeOn`, `scratchRelay`, `scratchFaceRelay`, `sharedChrome`, `renewChrome`, `chromePage`, `handOut` or `ensure`, anywhere, in code, string or pattern. The rule's own file, which lists the words, is not judged.
- The test plants a rule that only takes the node it is handed (green, its own test folder naming `scratchNode` not judged) and one that starts a browser only inside an if (red).

## No suite can start a node or a browser, but the start/stop suite

Every suite but the start/stop suite is scanned for these words.

- No `.js` file in a `test/` folder holds one of the same words, anywhere in it, but these, left out by path (the list is `ALLOWED` of spirit/app/testicle/engine/starts, which testicle's engine judges by too, plus this rule's own suite):
  - the start/stop suite, `spirit/testicle/restart`, the one suite that starts and stops nodes and relays;
  - this rule's own suite, which plants the words.
- The test plants, in a tree of its own, a start/stop suite that starts a relay and a suite naming none of the words (green), a relay suite that starts a relay of its own (red), and a suite that starts its own node only inside an if (red).
- The top-level suite, `spirit/test/script.js`, is read like every other suite, though no folder stands before its `test/`. The test plants that suite starting a node of its own: red.
