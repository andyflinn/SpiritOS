# The app folder rules module

Its test is `./script.js`; the module is `../script.js`, the part "1 to 6, for each sub-folder" (appRules) of the app general rules, with the checks of the sub-folders it is said on, run by `spirit/testicle/run/none/script.js`.

The test plants a tiny script breaking a rule and one keeping it, so a module that passes everything is red.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- On a planted git tree, a new-format app with its `manifest.json` has its manifest there and valid; its face rule judges
  `element/script.js`. A folder of the old format, its `<name>.json` saying identity, mount, shell and node, has no manifest there:
  its `<name>.json` is read as none.

## Its contract (the runners of spirit/testicle/run/ have no part of their own); it holds the rules of singularRules and appAppRules too

A `-child-` general test beside `spirit/app/manager/script.js` (`./TEST_SYSTEM.md`): it judges `spirit/app/manager/script.js` and `spirit/app/` and
below. Given a file, it judges the app that file is in; given none, or a file of the app branch itself, every
sub-folder. Given several, each in turn, in one run, its results reported for that file (testReport's
`test.forScript`): it processes every script listed in the arguments that fits. Judged on disc, from
the files and their code with comments left out; no node is started.

**Its rule modules**: the runner runs `spirit/testicle/test/app/any/folderRules/script.js` (1 to 6), `singularRules/script.js` (0) and `appAppRules/script.js` (the app app, no app a shell), every title kept; the two checks of the app app are said by `appAppRules`. Each module's own test is beside it, `test/script.js`.

Rules 0 to 6 are the rules for the sub-folders of run://spirit/app/.

### Requirements

**Rule 0, job and event.** The names are singular: `job` (its face `spirit/app/job/`) and `event`.
- No file or folder is named `jobs` or `events` (`jobs/`, `jobs.js`, `jobs-<what>.js` and the like).
- `spirit/job/` and the event branch (its verbs the spirit branch's) are branches, with `api.js` and `data.js`; `spirit/app/job/` is the face.
- `spirit/job/script.js` declares search, get, create, cancel and delete; the spirit branch (`spirit/script.js`) subscribe and publish:
  the words unchanged.
- No product file calls a verb by its old name (`'jobs.get'`, `'events.publish'` ...), nor `spirit.jobs` or
  `spirit.events`.

**The app app.**
- No manifest says `shell.true`; there is no app app.
- Its element is the app selector, `spirit/element/script.js`.
- The old shell app, the app selector script and its folder are gone.
- The app branch is intrinsic: changeAppIcon, changeAppLabel, detail, rowFormAppActive, rowFormSetShell,
  rowFormToggle and serverDEBUG stand in `spirit/element/search/app/`.
- There is no node default shell and no nodeShell script: no shell choice.

**The sub-folders.** `spirit/app/test/` is the app branch's own test folder, the one sub-folder with no manifest. For
every other sub-folder `spirit/app/<name>/`:
- Rules 1 and 2: sub-folders of this folder are for plugin applications; a manifest
  run://spirit/app/[name]/[name].json must exist, and it must be valid. Valid: it parses; `identity` has an
  icon, a label and `intrinsic` true or false; `mount` is an object; `shell` has `true`, `mount`
  and `tile`, `node` has `mount` and may have `run`, each true or false.
- Rule 3: it says whether it has a face, a server living while the node lives, or a server only while handling a
  request; at least one: `shell.mount` (a face), `node.mount` (a server living with the
  node), `node.run` (a run).
- Rule 4: an app with a face has its main screen element at spirit/app/[name]/element.js. With a
  face, `element.js` is there and its `module.exports` offers a create, placed by its own path; with none, there is no
  `element.js`.
- Rule 5: an intrinsic app's additional elements belong in spirit/element/; a non-intrinsic app's in
  spirit/app/[name]/element/. An element is a script whose `module.exports` offers a
  create; a helper with no create is no element and lives in require. An intrinsic
  app's folder holds none but `element.js`; a non-intrinsic app's others stand in its `element/`.
- Rule 6: an app that serves verbs holds, in its spirit/app/[name]/ folder, a valid api.js, a data.js and a
  json description file for each verb it serves. An app with a server has an `api.js`. With one, it loads and declares
  verbs and `data.js` is there. Each verb's `<verb>.json` is judged by `spirit/testicle/test/any/branchRules/script.js` on every branch, apps
  and system alike, both ways and with its arguments.
- Rule 8: the verb list is checked by this general test: what the
  console offers at `spirit.app.<name>`, asked of `spirit/console/command/script.js`'s `verbsAt`, is the app's verbs (its verb files),
  and beside them `remote` and `debug`, the auto-verbs every app server serves, when the app has a server, and only then.

### What its test must try to break

- A plural name left on a file, a folder, a verb or a call.
- The shell app or the app selector's old folder left standing beside the app app.
- A sub-folder with no manifest, or a manifest missing intrinsic or holding a non-boolean.
- A face whose main element is `<name>.js` or `browser<Name>.js` instead of `element.js`.
- An element left in an intrinsic app's folder, or outside a non-intrinsic app's `element/`.
- An app within an app, as testicle's gaps, with a manifest of its own: its `element/script.js` is its own face, never a stray
  of the app around it; any other element in it still is.
- A verb served with no description file, or an app with a server and no `api.js`.
- The console offering `remote` or `debug` on an app with no server, or leaving out one of its verbs.
- A new-format app read as the old: its `manifest.json` taken for missing, or its face,
  `element/script.js`, not judged as its main element. Its manifest is valid by `spirit/type/object/manifest/script.js`; its
  folders say what it is: `element/script.js` a face, `server/script.js` a server, `cgi/script.js` a run per call.

What a placed element does on a page is judged by `spirit/testicle/test/browser/pageRules/script.js`; what an `api.js` serves, by
`spirit/testicle/test/any/branchRules/script.js`.
- A file of a sub-folder of `spirit/app/` that is no app, `spirit/app/manager/script.js`, taken for an app with no
  manifest, rather than judged with every app.
