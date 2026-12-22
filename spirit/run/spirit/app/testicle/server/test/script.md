# spirit/app/testicle/server/script.js: its own test

Testicle's server since goal/G49.36 (box v11): the verbs `../../script.js` declares, each handed to the engine,
`../../engine/script.js`, whose own suite judges what the engine does (`../../engine/test/script.md`). This test judges what the
server adds: the verbs it serves, one per action (goal/G49.50, box v2), none taking an op.

The node its runner provides (goal/G49.70), restarted over a testicle state of its own planted through spirit/testicle/planter and put back after, testicle switched on there in debug mode, interactive, so its runner runs
nothing by itself. Debug testicle sees only its fakes folder, so the scripts the checks name are fakes planted there: `spirit/app/testicle/temp/zzServed/script.js` and `zzServed/server/script.js`, each with its own test.

## Requirements

- It serves script.get, script.search, script.set, suite.search, suite.set, testicle.search, testicle.result, testicle.rename,
  script.hold, run, run.red, busy, preferences, subscribe and unsubscribe; none is refused as a verb it has not.
- An op among a verb's arguments is refused at the door.
- script.search (goal/G49.58, box v54) reads testicle's script table: with no words it answers a payload of rows, more a boolean; its items are keyed by the script path, the label the row without hash and without deleted; the full path of a
  script the file cache lacks (a planted server script, `zzServed/server/script.js`) or of a servable one is listed first.
- script.get answers the row of the script it names; script.set sets its class and answers the row.
- suite.set sets a suite's success; suite.search with result red lists the red suites, result green the green ones.
- testicle.result sets a result; testicle.search with result red alone is the red search and lists it. testicle.rename of a
  title no row has: `no-such-test`, 404. script.hold without a script is refused; asked without holder, the red script unheld.
- busy answers a boolean; preferences asked with nothing answers interactive, true by default.

## What its test must try to break

A verb served that the interface does not declare, or an old verb still answering; a verb wired to the wrong action
(a rename taken for a hold, a hold for a result); red filtering the wrong outcome; an op slipping through.

- preferences asked with nothing answers one object, `preferences`: `interactive` true and `scriptJson` false by default (goal/G49.60).
