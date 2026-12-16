# spirit/testicle/test/any/verbAnswerRules/test/script.js

The test of `spirit/testicle/test/any/verbAnswerRules/script.js` (its contract: `../script.md`), and of no other module.

It plants a tree in its temp folder: two types (`spirit/type/object/zzcard/script.js` and the empty object,
`spirit/type/object/script.js`), a folder `spirit/zzgood/` whose two verbs answer those types, a folder `spirit/zzbad/`
whose four verbs answer a list of fields, a type that is not there, a path outside `spirit/type/` and nothing, a file
that is no verb and a verb file in a test folder. It hands the rule each folder's script, then no script with the planted
tree's file list, and checks which files it judged and which it found red.
