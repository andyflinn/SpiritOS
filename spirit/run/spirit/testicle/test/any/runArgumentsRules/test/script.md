# The run-arguments rules module

goal/G49.58. Its test is `./script.js`; the module is `../script.js`, run by `spirit/testicle/run/none/script.js`.

Andy: *"NO FUCKING PRODUCTION CODE READS FUCKING PRODUCTION CODE! - addendum to app manifest format: runArguments:spirit.type.boolean"*; *"if the fuckin app has no fuckin run-arguments, the fuckin app needs no fuckin face on its own"*. The box: *"Tests (they may read code): runArguments is true exactly when run.json's request is not empty; an app with it true has an element built on the common part that draws no form, button or status of its own."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- `checks(scriptPath, tools)` says two tests, each judging the app the script handed belongs to (the nearest folder above it that holds a `manifest.json`, under `spirit/app/`, nested job apps included); given no script, every app of the tree; a script that belongs to no app is green.
- The rules judge cgi apps only: an app with no `cgi/script.js` (the testicle, a server app whose run takes a suite) is green in both tests, whatever its manifest and `run.json` say (Andy, 2026-12-08 21:08: *"the manifest:runArguments applies to cgi apps"*).
- `its manifest says runArguments exactly when its run.json asks for arguments`: the manifest's `runArguments` (absent means false) is true exactly when the app's `run.json` has a request that is not empty (no `run.json`: empty).
- `an app that takes run arguments has an element built on the common part, drawing nothing of its own`: for an app whose manifest says `runArguments` true: it has `element/script.js`, that requires `spirit/element/oneShotJobElement/script.js` by its full path and calls its `create`, and creates no button, input, textarea, select or form, and writes no such tag. An app whose `runArguments` is false is not judged here: it keeps its own face.
- These tests may read code (the box); production code does not (that is `codeReadRules`).

### What its test must try to break

Planted apps: the agreeing pair (true with a request), the two readings of false (absent, written false) with an empty request, no `run.json`; each disagreement (request not said, request with false written, true with an empty request, true with no `run.json`) red; an element with its own button, with its own input and status line, not built on the common part, missing altogether: each red; a face app with its own button green; a script of no app green; none handed, red for the whole planted tree; another app's fault does not make this app red.
