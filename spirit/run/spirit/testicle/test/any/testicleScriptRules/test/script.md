# spirit/testicle/test/any/testicleScriptRules/test/script.js

The test of the rule module `testicleScriptRules` (goal/G49.60, issue 14: the old script-sibling-general suite, now a product rule module).

- It applies to a product script under `spirit/app/testicle/`, not to a test file, a temp file, another branch or a non-.js file.
- Its two titles, judged on planted git trees: `it is a script on disc`, and `'use strict' heads it` (a comment line may come first; any other first line of code is red).
