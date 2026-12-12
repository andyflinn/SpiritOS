# spirit/testicle/test/any/twigRules/test/script.js

The test of the rule module `twigRules` (goal/G49.60, issue 14: no twig general tests).

- One rule on planted git trees: no tracked file under a `test/` folder is named with `-child-` or `-sibling-`. The five that stand today (script-sibling-browser, -general, -node; search-child-browser, -general) become product rule modules of `spirit/testicle` (`test/any`, `test/browser`, `test/node`).
- A file that only says the words is not named by them.
- The engine's own `-child-`/`-sibling-` name rule goes with them: the engine's test.

- A second rule: no production script (not under a test folder) tells a twig general test by its name, holding `-(child|sibling)-`, `-child-` or `-sibling-`. Today that is testModule, testReport, the engine and publishData's cgi; their own tests plant such names as fixtures and move with them.
