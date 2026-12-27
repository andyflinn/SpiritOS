# spirit/app/testicle/script.js — its own test

Testicle's interface (api.js before goal/G49.36; this test and its spec move to test/script.js and test/script.md with it):
every verb it serves, each argument with its rule. Owed since the rule *"every production script has its own test"*
(goal/G47.1, box v72). Each verb's arguments are judged by `spirit.checkArgs`.

## Requirements (goal/G49.36, box v11)

- It exports `{ verbs }` and nothing else, its verbs a list of names (goal/G49.42: the loader puts the table from each
  `<verb>.json` in its place); every rule of that table is one of `spirit.ruleNames` or a type's path.
- ONE VERB PER ACTION (goal/G49.50, box v2): its verbs are `script.get`, `script.set`, `suite.search`, `suite.set`,
  `testicle.search`, `testicle.result`, `testicle.rename`, `script.hold`, and the app's own `run`, `busy` and `preferences`; since goal/G49.75 also `gaps.run`, `gaps.due`, `gaps.reply` and `gaps.cancel` (Andy: *"GAPS will be run by testicle itself"*).
  None of the old verbs is left: `script`, `suite`, `testicle`, `red`, `hold`,
  `script.classify`, `suite.success`, `testicle.set`, `testicle.title`; the testicle op type is gone.
- Each is declared field by field in its own `<verb>.json`, request and reply as the box lists them, with no `op`.
- `busy {}`, `preferences { preferences? }`, one object of the testiclePreferences type (goal/G49.60), and `run { script, suite, testicle? }` as before. `subscribe` and
  `unsubscribe` are the app server's, described in `spirit/server/app/verbs` (goal/G49.68).
- No .json of an old verb is left; the others stay.
- The callers move with the verbs: spirit/testicle/testReport (testicle.result, suite.set) and
  spirit/testicle/scriptClassify (script.set) send no op.
- The new app shape: each move of the box, the tests with their scripts; testicle.js and its test gone; engine/script.js
  required by server/script.js; job/analyze and AGENTS.md stay; spirit.isAppPath and isBranchPath take it; its facts say the
  new format with a server; no production file names an old path.

## What its test must try to break

An old verb or its .json left behind; a table verb still taking an op; a caller still sending one;
an old file left, a moved file missing, the engine left inside the server.

- Every manifest.json under spirit/app/testicle (testicle and the job it owns, publishdata; gaps runs inside testicle since goal/G49.75 and has none) says `intrinsic: true` (Andy, goal/G49.60: *"if owned by fucking testicle, it's fucking intrinsic"*).

## The lab verbs (goal/G49.60, issue 13)

- `lab.hand { files }` (a textMap of the files to plant), `lab.give { id }` (a word, the slot) each answer one slot: id, state, holder, port, folder, since, typed as the lab type holds them. No `op`, no other member; `lab.get` is not a verb.
- Owner only until granted, and the lease, the wait when the lab is full and the refusal of a slot not in the lab object are the lab module's tests, not this one's.

## suite.whole.lab, and suite.set without requires (goal/G49.75)

- `suite.whole.lab { suite }` answers `{ started }`: the running suite asks for the whole lab; its request type is spirit/type/object/suiteWholeLabAsk, its reply spirit/type/object/started.
- `suite.set` declares script, suite, success and reason?; it takes no requires, a script's requires being what its own code names.

## setup, a setup check starts (goal/G49.75; Andy, 2026-12-24: "A SETUP SHOULD BE COMPLETED SO THAT A SUITES TESTS CAN RUN")

`setup` {script, suite, test} is sent by the reporter as a setup check starts. If that suite is the one testicle runs, testicle holds its 5 s silence kill until the next result, and answers true; otherwise false.

## permit, the signed time grants (goal/G49.75; Andy, 2026-12-24: "shape agreed. build it", Q85: "yes")

`permit` {suite, title} signs a time grant for one current row on the repo owner's node: its measured ms, its code hash, grantMs its ms times 1.5 (spirit/testPermit). It writes the grant into the repo's testPermits.json, beside owner.json, commits that file alone and pushes it, and answers {suite, title, ms, grantMs, at}. Off the owner's node it is refused owner-only, a row it does not find no-such-test, a failed push push-failed. The verb lists of this suite and of the server's include it.
