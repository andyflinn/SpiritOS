# app.js

`spirit/run/spirit/app/manager/script.js` and its folder are the `app` branch (goal/G43.2). Its test is `./app.js`.

Andy, box: *"we build a skeleton core-api-branch, not a separate server, precisely the OLD way, the new branch is called "app""*.

It runs on the node its runner provides (goal/G49.70), which other suites share: it sets every app's `node.json` aside at its start, so the apps stand as before any press, and at its end it removes the apps it planted and writes the `node.json` files back.

## Requirements

- `spirit/app/manager/script.js` beside `spirit/app/`, which holds what every core branch holds: `api.js`, `AGENTS.md`, `data.js`, `search.json`.
- One verb, `app.search`, one optional search string, no filters: *"it's minimum, no filters, just a search string."* A filter is refused at the door.
- The node's branch list (`spirit.branch`, goal/G49.45) names the branch beside the others.
- `spirit/app/text/manifest.json` has `identity.icon` and `identity.label`: the text editor stands for the dummy server app
  these were written on, gone since 25a95142, as it is not intrinsic and mounts no server. The plugins are exactly the folders of `spirit/app/` the app rule takes (`spirit.isAppPath`). No app may take the name of a verb of the branch: a folder named `search` is no app (goal/G43.6).
- It answers as other searches do, key and label rows. It finds the text editor on an empty search and on its label, and not on words that fit nothing. The row carries the icon.
- A folder counts only with its `manifest.json` and its folders, read from the disk: a second one is found, and one without a manifest, `appSelector/` and `test/` are not. A folder of the old format, its own `<name>.json` beside `<name>.js`, is no app, and the list leaves it out (goal/G49.38).
- A face may call it: *"and yes, a face with no star can call appSearch"*; since goal/G43.18 (box v29) a face is whole or there is none, so the face rule refuses only contact.faceable. The hidden filter that comes with that is out of scope.

## app.active (goal/G43.9)

Andy, box: *"spirit.app gains a verb: "active"."* Peer review: wsl, yes.

- *"app.active { key, active } sets it; only the owner may."* `api.js` names it with both arguments, and it has `active.json`. Who may call it is the gate's (all APIs are the owner's until granted); this test calls as the owner and does not assert it.
- *"The user sets active, so Monitor and server start off."* Monitor is intrinsic since then (below), so always on: the test judges the Agent and the text editor, neither active before a press, in the file, and no row active before a press but an intrinsic app's.
- *"The node writes spirit/state/<key>/node.json."* True and false both land there.
- Writing it also starts or stops the app's server, if it has one (goal/G43.12). Only this verb does that: a hand edit of the file counts at the next boot. Specified in `./appServerMount.md`.
- *"A key not in spirit/app is refused, so no path can be written through it."* Unknown keys, `..`, a path, `appSelector`, `test` and empty are refused, and write nothing.
- *"spirit/state/ is not servable."* A plain GET does not hand the file over.
- *"app.search stays "just a search string"."* Its only argument is `q`.

## app.label (goal/G43.9)

Q4, *"Do a label change and allow-as-shell go in spirit/state/<name>/node.json, through two new verbs app.label and app.shell?"*, Andy: *"yes."*

- Each names its arguments, has its file, writes `node.json` keeping what else it holds, and never writes `<name>.json`.
- `node.json` overrides `<name>.json`: a search answers the new label.
- Both refuse a key that is no app.
- app.shell went with the Allow row (goal/G43.18, Q10): whether an app may be a shell is its `<name>.json`'s alone, and node.json holds no shell.

Q6, *"Does a changed icon go in spirit/state/<name>/node.json through a third new verb, app.icon?"*, Andy: *"yes."* `app.icon` is held the same way.

The first activate, Andy: *"on first activate, spirit/state/<name>/node.json should be initialized with the values from spirit/app/<name>/<name>.json"*, and on Q7: *"it just holds active (boolean), icon (glyph), label(string) and shell (boolean),"*. It copies label and icon (shell no more since goal/G43.18), holds nothing else, and keeps what the node already chose.

## Intrinsic (goal/G43.14)

- An app whose `<name>.json` says `identity.intrinsic` true is always active: its row says so with no press and nothing written to its `node.json`.
- `app.active` with false does not switch it off.
- Before any press, no row says active but an intrinsic app's.
- goal/G43.15: an app's row carries `intrinsic`, true or false. `app.active` on an intrinsic app is refused by name, not 200, with a code, and writes nothing.
- Not asserted by this test (`spirit/app/manager/script.js` does it; no test asserts it yet): the two G43.21 lines below.

## The shell-only apps in the new format (goal/G49.32)

The box: *"this item is only for SHELL-ONLY, NO-BRANCH apps"*, *"<app>/<app>.json --> compliant <app>/manifest.json"*,
*"<app>/element.js --> <app>/element/script.js"*, *"starter will lose it's description"*, *"the join app is left out"*. For
contact, file, grants, info, introSpector, job, media, monitor, starter and text:

- its `manifest.json` is its identity of before, `icon`, `label` and `intrinsic`, and nothing else; valid by
  `spirit/type/object/manifest/script.js`;
- no `<app>.json` and no `element.js` are left; its face is `element/script.js`, an element with a create;
- `spirit.isAppPath` takes it for a new-format app, and `spirit.isBranchPath` not for a branch;
- its test moved with its script, `test/element.js` and `.md` to `element/test/script.js` and `.md`;
- no production file of the tree names its old `element.js` or `<app>.json` (a test may, to judge it is gone);

## The one-shots as cgi apps with a verb run (goal/G49.32)

The box: the remaining one-shot jobs, publishdata, pullorigin and pushorigin, *"become cgi apps with a verb run"*; *"the old run kind
goes"*. For each:

- its `manifest.json` is its identity of before alone; no `<app>.json` or `<app>.js` is left;
- it is a cgi app and a branch: `cgi/script.js`, `script.js` and `client/script.js`, no server and no face;
- its `script.js` declares the one verb `run`, taking nothing; its `run.json` describes it; it holds an `AGENTS.md`;
- its `client/script.js` is a branch with no reads;
- the node takes `app.active` for it, and its row says `cgi` with no `run` and no `runOnly` (goal/G43.21's refusal goes).

And: pullorigin's and pushorigin's work stands in `engine/script.js`; the push in `spirit/git/push/script.js`, called by
pushorigin's engine and publishdata's cgi script, so no production file outside pushorigin names it; publishdata's agentReadme and
measure each `<script>/script.js`; the tests moved with their scripts; and the job engine, the app manager, the app list, the
monitor task and appFacts read no `node.run` and no `runOnly`.

## One reader of an app's active state (goal/G49.75)

`isActive(rootDir, dir)` is the one rule for whether an app is on: always active by its facts, or its `node.json` says `active: true`. The app list uses it, and so does the job engine when the node starts its app servers at boot, so checking the reader checks what boot starts (Andy, 2026-12-23: *"if you prove that an apps active-state listens to the stored state, is that not proof that the app will start at boot, too?"*; the same rule was written twice).

## The app list follows only app files (goal/G49.75)

The node republishes its app list when a file of an app changes: a `manifest.json`, an app folder, or a part of an app folder (its `script.js`, or its `element`, `server`, `cgi` or `client` and their `script.js`). A `script.js` anywhere else is no app file: planting hundreds of scripts no longer walks the whole tree once for each.
