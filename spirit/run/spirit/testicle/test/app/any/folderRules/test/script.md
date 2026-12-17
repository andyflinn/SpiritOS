# The app folder rules module

goal/G49.27, step 2b. Its test is `./script.js`; the module is `../script.js`, the part "1 to 6, for each sub-folder" (appRules) of the old app -general runner of spirit/test/, with the checks of the sub-folders it is said on, moved into a rule module, its runner now `spirit/testicle/run/none/script.js`.

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- On a planted git tree, a new-format app with its `manifest.json` has its manifest there and valid; its face rule judges
  `element/script.js`. A folder of the old format, its `<name>.json` saying identity, mount, shell and node, has no manifest there:
  its `<name>.json` is read as none (goal/G49.38).

## Its contract, as the old runner's spec said it (moved here, goal/G49.27, step 3: the runners of spirit/testicle/run/ have no part of their own); it holds the rules of singularRules and appAppRules too

A `-child-` general test beside `spirit/app/manager/script.js` (`./TEST_SYSTEM.md`): it judges `spirit/app/manager/script.js` and `spirit/app/` and
below. Given a file, it judges the app that file is in; given none, or a file of the app branch itself, every
sub-folder. Given several, each in turn, in one run, its results reported for that file (testReport's
`test.forScript`; box v94, 2: *"else it will process all scripts listed in the arguments that fit"*). Judged on disc, from
the files and their code with comments left out; no node is started.

**Its rule modules** (goal/G49.27, step 2b): this file is the runner of `spirit/testicle/test/app/any/folderRules/script.js` (1 to 6), `singularRules/script.js` (0) and `appAppRules/script.js` (the app app, no app a shell), every title kept; the last two checks of the app app, which never ran here (they stood outside the function that defined the reporter), are said by `appAppRules`. Each module's own test is beside it, `test/script.js`.

goal/G43.32. Andy, the box: *"rules for sub-folders of run://spirit/app/"*, rules 0 to 6, and of the name: *"if
spirit/testicle/test/app/any/folderRules/script.js works that is my decision."*

### Requirements

**Rule 0, job and event.** Andy: *"\"jobs\" and it's face spirit/app/jobs/ will be renamed, \"job\" (singular) and the
same will happen for \"events\", which will be renamed \"event\""*.
- No file or folder is named `jobs` or `events` (`jobs/`, `jobs.js`, `jobs-<what>.js` and the like).
- `spirit/job/` and the event branch (its verbs the spirit branch's since goal/G49.23) are branches, with `api.js` and `data.js`; `spirit/app/job/` is the face.
- `spirit/job/script.js` declares search, get, create, cancel and delete; the spirit branch (`spirit/script.js`, the event branch's api.js until goal/G49.23) subscribe and publish:
  the words unchanged. Andy: *"all, the verb changes are approved."*
- No product file calls a verb by its old name (`'jobs.get'`, `'events.publish'` ...), nor `spirit.jobs` or
  `spirit.events`.

**The app app** (the box, decided).
- The app app's manifest said `shell.true` true (the app app and every `shell.true` gone since goal/G49.4).
- Its element was today's app selector (`spirit/element/script.js` since goal/G49.4).
- The old shell app, the app selector script and its folder are gone.
- The app branch is intrinsic: changeAppIcon, changeAppLabel, detail, rowFormAppActive, rowFormSetShell,
  rowFormToggle and serverDEBUG stand in `spirit/element/search/app/`.
- The node's default shell was `app` (the nodeShell script, gone with every shell choice in goal/G49.4).

**The sub-folders.** `spirit/app/test/` is the app branch's own test folder, the one sub-folder with no manifest. For
every other sub-folder `spirit/app/<name>/`:
- Rules 1 and 2: *"sub folders of this folder are meant for plugin-applications."*, *"a manifest called
  run://spirit/app/[name]/[name].json must exists ..., and it must be valid."* Valid: it parses; `identity` has an
  icon, a label and `intrinsic` true or false (the box, decided); `mount` is an object; `shell` has `true`, `mount`
  and `tile`, `node` has `mount` and may have `run`, each true or false.
- Rule 3: *"does it have a face? a server? Is it a persistent server process that lives while the node lives, or only
  while handling a request?"* It says at least one: `shell.mount` (a face), `node.mount` (a server living with the
  node), `node.run` (a run).
- Rule 4: *"if the application has a face, its main screen element must be spirit/app/[name]/element.js."* With a
  face, `element.js` is there and its `module.exports` offers a create, placed by its own path; with none, there is no
  `element.js`.
- Rule 5: *"if the app is intrinsic, its additional elements belong in spirit/element/ if the app is not intrinsic, the
  additional elements belong in spirit/app/[name]/element/."* An element is a script whose `module.exports` offers a
  create (Andy: *"helpers with no create are no fucking elements. they live in require."*). An intrinsic
  app's folder holds none but `element.js`; a non-intrinsic app's others stand in its `element/`.
- Rule 6: *"an app that serves verbs must also contain, in the spirit/app/[name]/ folder a valid api.js, a data.js and a
  json description file for each verb it serves."* An app with a server has an `api.js`. With one, it loads and declares
  verbs and `data.js` is there. Each verb's `<verb>.json` is judged by `spirit/testicle/test/any/branchRules/script.js` on every branch, apps
  and system alike, both ways and with its arguments (goal/G47.4).
- Rule 8 (goal/G48.8; Andy: *"wsl, let the verb list be checked by a general test like app-child-general"*): what the
  console offers at `spirit.app.<name>`, asked of `spirit/console/command/script.js`'s `verbsAt`, is the app's verbs (its verb files),
  and beside them `remote` and `debug`, the auto-verbs every app server serves, when the app has a server, and only then.

### What its test must try to break

- A plural name left on a file, a folder, a verb or a call.
- The shell app or the app selector's old folder left standing beside the app app.
- A sub-folder with no manifest, or a manifest missing intrinsic or holding a non-boolean.
- A face whose main element is `<name>.js` or `browser<Name>.js` instead of `element.js`.
- An element left in an intrinsic app's folder, or outside a non-intrinsic app's `element/`.
- An app within an app, as testicle's gaps, with a manifest of its own: its `element/script.js` is its own face, never a stray
  of the app around it (goal/G49.70: it held 40 of testicle's scripts red); any other element in it still is.
- A verb served with no description file, or an app with a server and no `api.js`.
- The console offering `remote` or `debug` on an app with no server, or leaving out one of its verbs.
- A new-format app (goal/G49.29; goal/G49.31) read as the old: its `manifest.json` taken for missing, or its face,
  `element/script.js`, not judged as its main element. Its manifest is valid by `spirit/type/object/manifest/script.js`; its
  folders say what it is: `element/script.js` a face, `server/script.js` a server, `cgi/script.js` a run per call.

What a placed element does on a page is judged by `spirit/testicle/test/browser/pageRules/script.js`; what an `api.js` serves, by
`spirit/testicle/test/any/branchRules/script.js`.
- A file of a sub-folder of `spirit/app/` that is no app, `spirit/app/manager/script.js` (goal/G49.32), taken for an app with no
  manifest, rather than judged with every app.
