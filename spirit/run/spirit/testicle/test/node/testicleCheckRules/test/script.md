# spirit/testicle/test/node/testicleCheckRules/test/script.js

The test of the rule module `testicleCheckRules` (goal/G49.60, issue 14: the old script-sibling-node suite, now a product rule module).

- It applies to a product script under `spirit/app/testicle/`, as the other two do.
- Its two titles, judged on planted git trees: `node reads it as a script: node --check passes` (a syntax error or a missing file is red), and `its first plain require is the spirit object, spirit/script.js` (the relative path to the run folder's spirit/script.js or the spirit path passes, so does a script that requires nothing; another first require is red).
