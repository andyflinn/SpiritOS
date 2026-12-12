# spirit/element/oneShotJobElement/test/script.js

The tests of spirit/element/oneShotJobElement/script.js (goal/G49.58, step 5; Andy, 2026-12-08 13:10: "make a fucking element that supplies all common parts, and then the jobs element only needs to fill that template"), in a real Chrome on a scratch node's face page, with a one-shot job app planted in the scratch tree.

- A scratch node comes up with a one-shot job app and a type with a face planted, and Chrome opens its face page.
- It loads through spirit.requireScript and hands out create.
- Given an app, it draws a field for each argument of the app's run verb, data-part field:<argument>.
- An argument whose type names no face is drawn as a plain input.
- An argument whose type names a face is drawn by that element, with no plain input of its own.
- It draws one run button and one status line, the task's, and no second of either.
- Pressed, Run calls the app's run with the argument typed into its field, and the status line shows what the app published of it.
- A widgets exception of the call draws that element for its argument, in place of the type's face and of the plain input.
- Destroyed, it leaves its container empty.

- An app whose `run` takes only optional arguments (types named with a trailing `?`) is drawn a Run button and no field (Andy, goal/G49.60, of the Doc staleness job: *"why the fuck would i have to schose a script, it's the same as the box review. it's a fucking button"*). Planted as `zztwo`. The fields tests of `zzone`, whose `pick` is optional, are `spirit/type/string/zzFaced` with a face: the build that draws no optional field must plant `pick` as required there.
