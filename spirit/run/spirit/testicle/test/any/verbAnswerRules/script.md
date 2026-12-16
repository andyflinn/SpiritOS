# spirit/testicle/test/any/verbAnswerRules/script.js

A general rule (Andy, goal/G49.70, 2026-12-16: "a general test MUST assert that all verb answers are defined spirit.type.*
definitions"): every verb file answers one defined type. A verb file is a `.json` holding a `request` object, outside
test and state folders and vendored code. Its `reply` must be the path of a script under `spirit/type/` that is there,
`spirit/type/object/script.js` for a verb with nothing to hand back; a list of fields, a missing type, any other path or
no `reply` is red.

Handed a script, it judges the verb files beside it, and applies only to a script that has some; handed none, it judges
every verb file in the run's file list (`tools.files().all`).
