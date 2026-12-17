# spirit/app/icons/script.js, the icons branch's interface

Its test is `./api.js`. The box (goal/G43.19, v16), 7: *"api.js is the branch's interface, the verbs and arguments the node checks a call against and a page binds by, not the code that handles a call (Andy: "appClient does NOT route to api.js, that file has a different purpose")"*; Q5: *"api.js at the app's top with no api/ folder"*; 5: *"the api branch is icons"*.

Who checks a call is goal/G43.32's decided 9, which replaces the node in that 7: the app's run, `spirit/server/app/script.js` in front of `icons.js`, checks it, never the node. Andy: *"isolation, we don't want the NODE to run the validation"*, *"for one-shot servers, appClient launches appServer with the argument "spirit/app/<name>/name.js""*.

A scratch node with Icons switched on, raw calls and a real Chrome on its face page. Whether a call started a run is read from the job `spirit.app.icons`, which names the pid of its last run; a call it allows is shown to change that pid first, so a new pid means a run.

## Requirements

- ONE VERB PER ACTION (goal/G49.50, box v2): `icon.search {text?}` answers `{items, more}`; `icon.get {glyph}` `{row?}`; `icon.add {glyph, keywords?}` `{added, row, known?}`; `icon.set {glyph, keywords?}` `{changed, row?}`; `icon.delete {glyph}` `{deleted, glyph?}`, each declared in the branch with its own verb file. The verb `icon` and the icons op type are gone.
- It names its verbs, each argument with a rule; it requires only its companion `spirit/app/icons/client/script.js` (goal/G47.1) and `spirit/server/app/verbs/script.js` (goal/G49.68).
- `spirit.verb {branch: spirit.app.icons, which: ''}` names every verb of this file (goal/G49.45).
- A call it allows starts a run; on a page, `spirit.requireScript('spirit/app/icons/script.js')` answers its verbs, which answer a search, and refuses an argument it does not name.

## What its test must try to break

- A verb it does not name, an argument it does not name, a glyph that is no text, keywords that are no list, an op, which `icon.search` takes no more: each refused. The node knows the valid verbs and arguments from spirit/app/icons/script.js, so no run of the app is needed for it (Andy, goal/G49.70, Q8).

## Icons in the new format, a cgi app (goal/G49.35)

The box: *"icons runs once per call, a cgi-style app since G43.19: it moves into the new format as a cgi app, as pushorigin did
(G49.32)."* Judged from the run folder, so this suite says the same wherever it stands:

- each of the box's moves done, nothing left at its old place: `icons.json` to `manifest.json`, `server/server.js` to
  `engine/script.js`, `icons.js` to `cgi/script.js`, `data.js` to `client/script.js`, `api.js` to `script.js`, `element.js` to
  `element/script.js`, and each test with its script;
- its five verb files and `AGENTS.md` stand at its top; its `manifest.json` is icon 😄, label Icons, intrinsic false, and nothing else;
- it is a cgi app with a face and no server folder, `spirit.isAppPath` taking it and `spirit.isBranchPath` taking it for a branch;
- the icon selector stays at `spirit/element/search/icon/`, with its list and its row;
- the shared format is the new type `spirit/type/object/iconRow/script.js`, with its test, named by icons' engine and by the
  selector's list;
- no production file names its old paths.

The interface judged is `script.js` once it is there, `api.js` before, and its companion `client/script.js`, `data.js` before.
