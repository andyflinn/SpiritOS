# spirit/app/info/element/script.js

The Info app (goal/G40.10, G41.6, G43.24): what this node says about itself to anybody who asks, its name and its
description; the two relay forms; and the key rotation. Since goal/G43.24 it is an app of `spirit/app/`, intrinsic by its
own `manifest.json`, and a wrapper (Andy: *"no i want those apps to basically be wrappers for spirit/element/ things...."*):
all of Info is the element nodeInfo (`spirit/element/nodeInfo/script.js`, its contract `spirit/element/nodeInfo/test/script.md`).
Its test is `./info.js`; its manifest, its tile and its opening in a real Chrome are judged in
its wrapper part (below).

## Requirements

- **Mounted the new shell's way** (Andy: *"box that these apps must mount in the new format of the new shell."*), as
  `spirit/app/file/element/script.js` is: it sets `spirit.required.spirit.app.info.element = { create(container, { open }) -> { destroy() } }`. No
  `spirit.shell.activateApp`.
- **A wrapper**: it loads `spirit/element/nodeInfo/script.js` through `spirit.requireScript` (rule/26), and only that. It asks nothing
  itself (no verb, no api, no data.js, no relay, no card) and draws no markup of its own.
- `create(container, opts)` empties the container and, once nodeInfo is loaded, makes
  `spirit.required.spirit.element.nodeInfo.create(container, { open })`, handing on `opts.open`, the stack its mounter opens layers in,
  and nothing else; made with no opts, nodeInfo gets no `open` and keeps its own stack.
- nodeInfo refused, the container says its error, `spirit/element/nodeInfo/script.js could not be loaded: <reason>` (goal/G49.75: a use finding its part's error writes the error's message in its place).
- `destroy()` destroys nodeInfo and empties the container; destroyed before nodeInfo loads, nothing is made.

## What its test must try to break

- Anything Info asks or draws itself instead of nodeInfo.
- A mount through the old shell.
- The mounter's `open` not handed on, or something else handed with it.
- nodeInfo made after destroy, or left undestroyed.

## The wrapper part: spirit/app/info/element/script.js: Info, a wrapper mounted the new shell's way

goal/G43.24, requirements 1 to 7, for Info. Its test is the wrapper part of `./element.js`: the tree read as it is, `./element.js` run (its own checks, not this part again), then a real node on a lab node reset to the files under test (goal/G47.3) (tracked and new, not ignored) and real clicks in a real Chrome on `/face.html`, on the shell app (`spirit/element/script.js`) as boot.js draws it.

Andy: *"i just moved them, didn't fix the manifest."* (4f01465b: shell/info is spirit/app/info/, shell/grants is spirit/app/grants/), *"no i want those apps to basically be wrappers for spirit/element/ things...."*, and *"box that these apps must mount in the new format of the new shell."*

### Requirements

#### 1. The manifest

- its `manifest.json` holds what file's holds, the new form (goal/G49.32: flat, as spirit/type/object/manifest/script.js has it; what kind of app it is, its folders say): `{icon, label, intrinsic: true}` and nothing else, no description; its face `element/script.js`; no `server/script.js` and no `cgi/script.js`, so the node starts nothing for it; `spirit.isAppPath` takes it, and no `info.json` is left. Its face, `element/script.js`, is what the page loads.
- Icon and label as they were: Info ℹ️.
- Q1, the old description sentence: *"it goes."*

#### 2. Intrinsic by its own `manifest.json`

- The node's `app.search` lists info intrinsic, so always active. (Its leaving coreFiles.js's INTRINSIC list is `spirit/fs/coreFiles/test/script.js`; the old shell's list was checked by the old shell's info-grants test, deleted with the old shell in goal/G43.30.)

#### 3. In the shell as before

- With nothing pressed, the shell shows its tile.
- Info's tile opens Info: its name and description fields (`data-field` label and description) and its Rotate this node's cipher key button, nothing "could not be loaded", one bar in view, `ℹ️ Info`; its ✕ shows the tiles again.

#### 4 and 5. The move

Done: its test runs from its new place, and `shell/` is gone. Their checks are dropped (goal/G47.1); a require of a file that is not there is `spirit/testicle/test/any/moduleRules/script.js`'s.

#### 6. A wrapper of spirit/element/

- `info.js` loads only `spirit/element/` scripts, through `spirit.requireScript`; requires no data.js; calls no verb (`.verb(`, `spirit.callOutcome`, `callDialog`, `fetch`, relay.status, node.card, auth.search/grant/revoke); draws no markup of its own.
- Info's own parts move into `spirit/element/nodeInfo/script.js` (Q2: *"nodeInfo is fine."*): info.js loads it. (What nodeInfo asks and draws is `spirit/element/nodeInfo/test/script.js`, its parts section.)

#### 7. The new shell's way

- No `spirit.shell.activateApp` in `info.js`.
- On the page, `spirit.requireScript('spirit/app/info/element/script.js')` sets `spirit.required.spirit.app.info.element`, whose `create(container, opts)` draws into the container and answers `{ destroy() }`.
