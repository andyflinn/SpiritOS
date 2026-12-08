# spirit/app/cognitive/job/identifyDocStaleness/element/script.js — its own test

The face of the first cognitive job app in the app detail (goal/G49.58, step 5; Andy: *"the jobs element only needs to fill that template"*). The drawing is the common element's, `spirit/element/oneShotJobElement`, tried by its own test.

- It hands out `create`, as the page's loader runs it.
- It fills the common element with this app and with no widgets of its own: the types name the faces.

## What its test must try to break

An element that draws a form, a button or a status of its own; one that names another app.
