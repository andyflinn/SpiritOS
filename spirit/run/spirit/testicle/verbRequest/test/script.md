# spirit/testicle/verbRequest/script.js

The fields a verb asks for, as the testicle rules read them (goal/G49.70; Andy: *"EVERY REQUEST FORMAT IS IDENTIFIED BY A spirit type"*).

- `fieldsOf(run, request)`: a request that is a type's path, `spirit/type/<...>/script.js` or a branch's own `spirit/<branch>/type/<...>/script.js` (a trailing `?` allowed), answers the members of that type script in the tree at `run`; a request that is an object answers that object; anything else, a path in no type folder, a type that is not there or a type with no members, answers `null`.
- `membersOf(run, path)`: the members of the type script at that path in the tree at `run`, or `null`.
