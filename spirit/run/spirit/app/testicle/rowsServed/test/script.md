# spirit/app/testicle/rowsServed/script.js — its own test

How the rows of the three tables are served, the fifth of the engine's other modules (goal/G49.60, issue 11). It is the first part of the engine's status and serving; the telling of changes stays for the next.

- It hands out five plain functions, each taking a row as the table stores it and answering a new object; none changes the row.
- `status(test, outcome)` is `needs running` for a test row, whatever its outcome; otherwise `still red` for a red outcome, `green` for a green one, and `needs running` for any other.
- `test(row)` serves a row of the testicle table: the key `script|suite|test|id` and exactly `id`, `script`, `suite`, `test`, `current`, `verified`, `tested`, `judged`, `suiteHash`, `severity` and `ms`, never `limitMs` (goal/G49.75: no hand limits); `id`, `tested`, `severity` are numbers, `current` and `verified` booleans, a missing `suiteHash` is `''`, a missing `ms` or `limitMs` is 0, and `judged` is as stored.
- `script(row)` serves a row of the script table: exactly `name`, `hash`, `deleted`, `changed`, `reClassify`, `browserOnly` and `nodeOnly` (booleans, and `changed` a number).
- `suite(row)` serves a row of the suite table: the key `script|suite` and exactly `script`, `suite`, `test` (boolean), `status` (from `status`), `deleted`, `outcome` as stored, `reason` (`''` when missing) and `changed`.
- `lean(row)` serves exactly `current`, `verified`, `tested` and `severity`, as stored, and `slow` as a boolean: testicle search answers its rows lean, and the list's slow button keeps only rows whose slow is true (Andy, 2026-12-24, goal/G49.75: "FUCKING ASSERT THE FUCKING NEW FUCKING COLUMN IN THE TESTICLE ROW: slow").
- The names are this test's suggestion; the engine's `statusOf`, `testServed`, `served`, `suiteServed` and `leanRow` are what it takes over. The module needs no file system, app server, database or engine.
