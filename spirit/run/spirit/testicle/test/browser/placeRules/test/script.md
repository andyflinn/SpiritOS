# The browser place rules module

Its test is `./script.js`; the module is `../script.js`, the part "given no file: the tree's rules, then every page module" of the browser runner, `spirit/testicle/run/browser/script.js`.

Its test plants a tiny script that breaks a rule and one that keeps it, so a module that passes everything is red.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `browser`, own `false`.
- It applies to the tree, given no file, and to no one script handed (the page rules judge that one).
- On the node the runner provides, serving them, and a git run that lists them, a planted product script that stands at its place once required loads on a page and keeps *"every product script that loads on a page stands on the spirit object under its own path"*; one that takes itself off its place as soon as it is placed loads on a page and is red on it.
- It does not run the page rules again on every page script: each script's own page rules already judge it.

- It starts no node: a general test starts no lab node or browser, not even inside a conditional block. It takes the node its runner hands it and turns on there the servers it needs; handed none, it is red.
