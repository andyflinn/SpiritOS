# spirit/testicle/verbRequest/script.js

The fields a verb asks for, as the testicle rules read them (goal/G49.70; Andy: *"EVERY REQUEST FORMAT IS IDENTIFIED BY A spirit type"*).

- `fieldsOf(request)`: a request that is a type's path, `spirit/type/<...>/script.js` or a branch's own `spirit/<branch>/type/<...>/script.js` (a trailing `?` allowed), answers the members of that type script, loaded through `spirit.requireScript` from the tree the spirit object serves, the one way a script reaches another; a request that is an object answers that object; anything else, a path in no type folder, a type that is not there (its load refused, and no promise of it left unanswered) or a type with no members, answers `null`.
- `shapeOf(side)`: what `fieldsOf` answers, or the side itself where that is `null`; `shaped(verbFile)`: a copy of a verb file whose `request` and `reply` are read through `shapeOf`, everything else kept, the file given left untouched. Tests that judge what a verb asks or answers read verb files through it.
- `membersOf(path)`: the members of the type script at that path, loaded through `spirit.requireScript`, or `null`.
