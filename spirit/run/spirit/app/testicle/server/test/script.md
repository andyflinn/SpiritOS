# spirit/app/testicle/server/script.js: its own test

Testicle's server since goal/G49.36 (box v11): the verbs `../../script.js` declares, each handed to the engine,
`../../engine/script.js`, whose own suite judges what the engine does (`../../engine/test/script.md`). This test judges what the
server adds: the verbs it serves and how one verb per table dispatches its op (Andy: *"i'm wondering if this app can't be organized
like agent where each table gets its folder"*).

A real node on a scratch copy of the tracked files, testicle switched on there in debug mode, interactive, so its runner runs
nothing by itself.

## Requirements

- It serves script, suite, testicle, run, busy, preferences, subscribe and unsubscribe; none is refused as a verb it has not.
- The nine old verbs are gone (script.get, script.classify, suite.search, suite.success, testicle.search, testicle.set,
  testicle.title, red, hold): each is refused as a verb it has not.
- Each table verb takes op by testicleOp: an op testicleOp does not take, add, is refused at the door; an op its table has not is
  refused `not-applicable-op`, 400 (script has get and set, suite and testicle search and set).
- script op get answers the row of the script it names.
- suite op set sets a suite's success; suite op search with result red lists the red suites, result green the green ones.
- testicle op set with verified sets a result; testicle op search with result red alone is the red search (box v11: *"red is no
  verb"*) and lists it. With oldTitle it is a title change (a title no row has: `no-such-test`, 404); with neither it is a hold
  (no test: `key-missing`, 400; asked without holder, the red unheld).
- busy answers a boolean; preferences asked with nothing answers interactive, true by default.

## What its test must try to break

A verb served that the interface does not declare, or an old verb still answering; an op dispatched to the wrong engine function
(a title change taken for a hold, a hold for a result); red filtering the wrong outcome; an op the table has not slipping through.
