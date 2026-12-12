# spirit/app/testicle/turn/script.js — its own test

The turn, the one thing at a time across a run and a classify (goal/G49.60, issues 11 and 12; cw: "a module you can test without a fake run").

- `open()` answers a turn: `take(kind)` (kind `run` or `classify`, any other refused) answers a release function when it is that kind's turn; `busy()`; `holder()` (`run`, `classify` or an empty text).
- One thing at a time: while a run or a classify is held, every take waits, run or classify. A classify asked during a run waits for it.
- Both kinds waiting: the classify goes first (the classifier says what is owed before anything runs). Within a kind, first asked is first answered.
- A release called twice frees the turn once. Two turns opened apart are apart.
- The engine hands its choice of next thing to it; the module reads no file and starts no process.
- The names are this test's suggestion.
