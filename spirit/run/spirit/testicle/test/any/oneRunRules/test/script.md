# spirit/testicle/test/any/oneRunRules/script.js

The general rule that nothing in the product is built for tests to run side by side. One test or classification runs at a time, and publishdata never runs beside one, so no lock, claim, pool or hand-out of lab nodes has anything to guard.

## Requirements

- A product script (one whose folder is not test) is red when its text names any of: the lab lock function (`withLabLock`), its lock file (`.lab.lock`), the lab-held flag (`labsHeld`), the lab pool limit (`MAX_LAB_NODES`), or the pool verbs `lab.hand` and `lab.give`.
- The words are matched in the whole text, strings included: a lock file is named in a string.
- The rule's own script builds the words from pieces, so it names none of them whole.
- Run with no script, it judges every product script of the tree; handed one, that script alone.

## Its test

`./script.js`: each forbidden word planted in a script's text is red, in code or in a string; a script naming none is green; the rule's own text is green. Then checks, over a tree planted in a temp folder, finds the planted script red, its neighbour green, and leaves the suite out.
