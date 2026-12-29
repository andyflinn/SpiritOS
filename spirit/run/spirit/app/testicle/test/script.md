# spirit/app/testicle/script.js — its own test

Testicle's interface: every verb it serves, each argument with its rule. Each verb's arguments are judged by `spirit.checkArgs`.

## Requirements

- It exports `{ verbs }` and nothing else, its verbs a list of names (the loader puts the table from each
  `<verb>.json` in its place); every rule of that table is one of `spirit.ruleNames` or a type's path.
- ONE VERB PER ACTION: its verbs are `script.get`, `script.set`, `suite.search`, `suite.set`,
  `testicle.search`, `testicle.result`, `testicle.rename`, `script.hold`, and the app's own `run`, `busy` and `preferences`, and `gaps.run`, `gaps.due`, `gaps.reply` and `gaps.cancel` (gaps is run by testicle itself).
  None of these old verbs is there: `script`, `suite`, `testicle`, `red`, `hold`,
  `script.classify`, `suite.success`, `testicle.set`, `testicle.title`; there is no testicle op type.
- Each is declared field by field in its own `<verb>.json`, request and reply, with no `op`.
- `busy {}`, `preferences { preferences? }`, one object of the testiclePreferences type, and `run { script, suite, testicle? }`. `subscribe` and
  `unsubscribe` are the app server's, described in `spirit/server/app/verbs`.
- No .json of an old verb is there; the others stay.
- The callers use these verbs: spirit/testicle/testReport (testicle.result, suite.set) and
  spirit/testicle/scriptClassify (script.set) send no op.
- The app shape: the tests stand with their scripts; no testicle.js nor its test; engine/script.js
  required by server/script.js; job/analyze and AGENTS.md stand; spirit.isAppPath and isBranchPath take it; its facts say the
  format with a server; no production file names an old path.

## What its test must try to break

An old verb or its .json left behind; a table verb still taking an op; a caller still sending one;
an old file left, a moved file missing, the engine left inside the server.

- Every manifest.json under spirit/app/testicle (testicle and the job it owns, publishdata; gaps runs inside testicle and has none) says `intrinsic: true`: whatever testicle owns is intrinsic.

## The lab verbs

- `lab.hand { files }` (a textMap of the files to plant), `lab.give { id }` (a word, the slot) each answer one slot: id, state, holder, port, folder, since, typed as the lab type holds them. No `op`, no other member; `lab.get` is not a verb.
- Owner only until granted, and the lease, the wait when the lab is full and the refusal of a slot not in the lab object are the lab module's tests, not this one's.

## suite.whole.lab, and suite.set without requires

- `suite.whole.lab { suite }` answers `{ started }`: the running suite asks for the whole lab; its request type is spirit/type/object/suiteWholeLabAsk, its reply spirit/type/object/started.
- `suite.set` declares script, suite, success and reason?; it takes no requires, a script's requires being what its own code names.

## setup, a setup check starts

A setup is completed so that a suite's tests can run.

`setup` {script, suite, test} is sent by the reporter as a setup check starts. If that suite is the one testicle runs, testicle holds its 5 s silence kill until the next result, and answers true; otherwise false.

## permit, the signed time grants

`permit` {suite, title} signs a time grant for one current row on the repo owner's node: its measured ms, its code hash, grantMs its ms times 1.5 (spirit/testPermit). It writes the grant into the repo's testPermits.json, beside owner.json, commits that file alone and pushes it, and answers {suite, title, ms, grantMs, at}. Off the owner's node it is refused owner-only, a row it does not find no-such-test, a failed push push-failed. The verb lists of this suite and of the server's include it.
