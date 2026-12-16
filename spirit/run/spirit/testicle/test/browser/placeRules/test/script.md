# The browser place rules module

goal/G49.27, step 2b. Its test is `./script.js`; the module is `../script.js`, the part "given no file: the tree's rules, then every page module" of the old -browser runner of spirit/test/ moved into a rule module, its runner now `spirit/testicle/run/browser/script.js`.

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `browser`, own `false`.
- It applies to the tree, given no file, and to no one script handed (the page rules judge that one).
- On the node the runner provides, serving them, and a git run that lists them, a planted product script that stands at its place once required loads on a page and keeps *"every product script that loads on a page stands on the spirit object under its own path"*; one that takes itself off its place as soon as it is placed loads on a page and is red on it.
- It does not run the page rules again on every page script: each script's own page rules already judge it (Andy, 2026-12-16, goal/G49.70: "i want redundancies removed wherever possible").

- It starts no node (goal/G49.70, Andy: *"general tests are not allowed to start lab nodes or browsers, even in an if (){ start shit: } block"*): it takes the node its runner hands it and turns on there the servers it needs; handed none, it is red.
