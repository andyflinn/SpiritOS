# spirit/app/testicle/script.js — its own test

Testicle's interface (api.js before goal/G49.36; this test and its spec move to test/script.js and test/script.md with it):
every verb it serves, each argument with its rule. Owed since the rule *"every production script has its own test"*
(goal/G47.1, box v72). Each verb's arguments are judged by `spirit.checkArgs`.

## Requirements (goal/G49.36, box v11)

- It exports `{ verbs }` and nothing else, its verbs a list of names (goal/G49.42: the loader puts the table from each
  `<verb>.json` in its place); every rule of that table is one of `spirit.ruleNames` or a type's path.
- A refactoring like agent (Andy: *"i'm wondering if this app can't be organized like agent where each table gets its
  folder"*): its verbs are `script`, `suite` and `testicle`, one per table, and the app's own `run`, `busy`, `preferences`,
  `subscribe` and `unsubscribe`. None of the old verbs is left: `red` (now a search for red rows), `hold`, `script.get`,
  `script.classify`, `suite.search`, `suite.success`, `testicle.search`, `testicle.set`, `testicle.title`.
- Each table verb takes `op`, required, by `spirit/type/string/testicleOp/script.js` (get, set, search); add and delete are
  refused, since the server writes the rows from the tree. `script`: get, and set for what classify sets today (script,
  browserOnly, nodeOnly); `suite`: search, and set for what success sets today (script, suite, success); `testicle`: search,
  and set for what set (script, suite, test, verified, severity, testHash), title (oldTitle, title) and hold (holder) set today.
- `busy {}`, `preferences { interactive? }`, `run { script, suite, testicle? }`, `subscribe { branch, run?, since? }` and
  `unsubscribe {}` as before.
- One `.json` per verb beside script.js: script.json, suite.json and testicle.json taking op by testicleOp; the others stay;
  no .json of an old verb is left.
- The callers move with the verbs: spirit/testicle/testReport and spirit/testicle/scriptClassify ask for no old verb and send
  op set to their table verb.
- The new app shape: each move of the box, the tests with their scripts; testicle.js and its test gone; engine/script.js
  required by server/script.js; job/analyze and AGENTS.md stay; spirit.isAppPath and isBranchPath take it; its facts say the
  new format with a server; no production file names an old path.

## What its test must try to break

An old verb or its .json left behind; a table verb taking add or delete, or no op; a caller still asking for an old verb;
an old file left, a moved file missing, the engine left inside the server.
