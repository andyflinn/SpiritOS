# spirit/testicle/test/any/verbAnswerRules/script.js

A general rule: every verb answer is a defined spirit.type.* definition, so every verb file answers one defined type. A verb file is a `.json` holding a `request`, an object or a type's path, outside
test and state folders and vendored code. Its `reply` must be the path of a script under `spirit/type/` that is there,
`spirit/type/object/script.js` for a verb with nothing to hand back; a list of fields, a missing type, any other path or
no `reply` is red.

Handed a script, it judges the verb files beside it, and applies only to a script that has some; handed none, it judges
every verb file in the run's file list (`tools.files().all`).

Every verb file also asks one defined type: every request format is identified by a spirit type. Its `request` must be the path of a script under `spirit/type/` that is there, `spirit/type/object/script.js` for a verb that takes nothing; a list of fields, a missing type or any other path is red.

Every verb file asks a typed request: no member of its request type, at any depth, through lists and other types, is the untyped `spirit/type/object/payload/script.js`. `spirit/publish.json` alone is excepted, since the publish verb cannot know what shape a published item has. A type's members are read from the type script's `members`.
