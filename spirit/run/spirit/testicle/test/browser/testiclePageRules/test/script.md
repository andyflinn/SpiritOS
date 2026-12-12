# spirit/testicle/test/browser/testiclePageRules/test/script.js

The test of the rule module `testiclePageRules` (goal/G49.60, issue 14: the old script-sibling-browser suite, now a product rule module).

- It applies to a product script under `spirit/app/testicle/`, as the other two do.
- Its two titles, judged on planted git trees: `it holds no NUL byte, so a page can load it as text` (a real NUL byte is red; the text of an escape is not one), and `it throws nothing at its top level`.
