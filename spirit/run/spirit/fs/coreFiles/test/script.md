# spirit/fs/coreFiles/script.js

Which files are core, grant-locked: the one table the commit check reads. A commit touching a core file needs Andy's
grant on the item. It needs nothing of the desk's.

## Its parts

- `isCore(repoPath, repoRoot)`: true when the repo-relative, `/`-separated path is core.
- `appIntrinsic(root, dir)`: what the app's `manifest.json` says of `intrinsic`; nothing for a folder that is no app.
- `appFacts(root, dir)`: an app's facts from its `manifest.json` and folders; null for a folder that is no app.
- `alwaysActive`, one of those facts, is the only place that says an app is always active: intrinsic true and no `server/script.js`. The app manager and the job engine ask it and write the rule nowhere themselves (Andy, goal/G49.75: "CLEAN UP THE MOTHERFUCKING HAND-ROLLING OF FUCKING CORE-FILE CHECKS!!!!!!!!!!!!!!!").
- `isCore` with no `repoRoot` judges the running tree; its callers in the node hand none.
- An app's facts are read once and kept for a tree whose file server keeps it (`keep(root)`, which the node's file server calls at start): asked about every file of an app, coreFiles reads its manifest one time, and again after `forget(root)`, which the file server calls when it sees a file or folder of the tree (its state folders aside) added or removed, or a manifest changed. A tree no file server keeps is read every time. coreFiles opens no watcher of its own: a recursive watch holds a tree open on Windows, and with one on lab nodes' trees, lab hand-outs could not reset them (goal/G49.75). The facts handed out are a copy. (Andy, goal/G49.75: "WHY THE FUCK DOES coreFiles not read all manifest files ONCE, and then only if it changes??????"; the reads were 0.9 s of a node's 1.8 s start.)
- No coded intrinsic list any more (goal/G43.30): it named `shell/` folders, and `shell/` is gone (Andy: *"can we delete
  run://shell/"*). coreFiles.js answers no `INTRINSIC` and no `intrinsic()`.

## Requirements

### What was core before goal/G41.29

- The face's boot: `spirit/shell/face.html`, `spirit/shell/boot/script.js`, `spirit/shell/seal/script.js`, `spirit/shell/face.css`, `spirit/shell/favicon.svg`.
- Join, whole: every file under `spirit/app/join/`. The login app went (goal/G43.18, box v29: the login is spirit.faceLogin).
- Never a manifest of an element (Desk's element manifests).
- Everything under `spirit/run/spirit/` and `spirit/run/spirit/element/`, the product's tests and their tools in `spirit/run/spirit/test/` among them (goal/G43.32).
- CodeMirror in `spirit/run/spirit/element/codeMirror/`, which the page loads on every boot (goal/G41.30,
  the review's H5; Andy: *"shell/node_modules/codemirror/ MUST BE \"core\""*).
- The frame: `spirit/script.js`, `spirit/shell/elements.css`, `spirit/shell/tokens.css`, `spirit/shell/shell.css`, `spirit/shell/ghost.svg`.
  index.html and `shell/navigationWrapper.js` left it with goal/G43.30, both gone.

### A core file's companion test files are core (goal/G41.29)

Andy: *"the red for a core file is a core file, too"*, and *"change spirit/coreFiles as well, by making a coreFiles-companion
files in the test-folder core files as well."*

- A file in a `test/` folder beside a core file, named after it (`test/<name>.js`, `test/<name>.md`), is core:
  `spirit/shell/boot/test/script.js` and `spirit/shell/boot/test/script.md` for `spirit/shell/boot/script.js`, `spirit/app/grants/element/test/script.md` for the
  intrinsic Grants app.
- A test named after a file that is not core stays writable: `spirit/app/desk/element/desk/test/script.js` for `spirit/app/desk/element/desk/script.js`.

## What its test must try to break

- A companion of a core file left writable, its `.md` above all.
- A companion of a file that is not core turned core.
- A manifest or an intrinsic app's data file turned core.

## Intrinsic, by the app's manifest (goal/G43.14, goal/G49.29)

- The code beside an app's `manifest.json` (`.js`, `.css`, `.html`) is core while it says `intrinsic` true.
- With false, nothing else in the folder is core: code, data and tests alike.
- A folder with no manifest is no app and stays core, as `appSelector/` and `test/` are.
- The rule reads the manifest as it is on disc, on a tree handed as the repo root.
- `spirit/app/contact/` is core in this tree, its manifest saying intrinsic true.

## No old format is read (goal/G49.38)

Andy: *"eliminate ALL support and documentation for legacy app support"*. A folder of the old format, `<name>.json` beside
`<name>.js`, `api.js`, `data.js` and `element.js`, is no app: `appFacts` answers null, `appIntrinsic` nothing, and its files
are core as any folder of `spirit/app/` that is no app, whatever its `<name>.json` says.

## The dependency part: what a core file loads is core

Once `./coreFiles-dependency.js`, now a section of `./script.js`. A general rule over every core file of the run (goal/G41.30; Andy: *"it looks like we better make sure that those files
that core files depend on, are core-files, too."*).

### Requirements

- **What a core file loads is core.** A core file is grant-locked (`spirit/fs/coreFiles/script.js`); a file it loads that is not
  could be rewritten by any page, and the core file would run what was written. For every tracked core `.js` and
  `.html` file outside a test folder, read from its code with comments left out:
  - a page's script and style tags (`src`, `href`), not an outside address;
  - a script's `require` of a file beside it;
  - `spirit.requireScript` of a literal path.
  Each such file that exists must be core, or the test is red naming it and the core files that load it.
- **run://shell/ is gone** (goal/G43.30; Andy: *"can we delete run://shell/"*), shell/shared/ with it: the rule that it held
  no core file (goal/G41.30) has nothing left to hold, and the test finds no tracked file under it.
- It must have judged something: over 50 core files read and over 50 loaded files asked.

### What its test must try to break

- A file a core page or script loads left writable.

## The infoGrants part: Info and Grants intrinsic by their own json

goal/G43.24, requirement 2. Its test, once `./coreFiles-infoGrants.js`, is a section of `./script.js`: coreFiles.js loaded as it is.

Andy: *"i just moved them, didn't fix the manifest."*, *"no i want those apps to basically be wrappers for spirit/element/ things...."*, and *"box that these apps must mount in the new format of the new shell."*

### Requirements

- `shell/info` and `shell/grants` leave coreFiles.js's INTRINSIC list; since goal/G43.30 there is no such list at all.
- `coreFiles.appIntrinsic` reads `info` and `grants` intrinsic from each one's own json.
