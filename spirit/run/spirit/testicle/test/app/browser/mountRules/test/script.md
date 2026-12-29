# The app browser rule module, the browser tests on one page

The browser tests run on one page. The module is `../script.js`, run by `spirit/testicle/run/browser/script.js`; this is also the runner's test. Its test is `./script.js`: the browser runner called inside the test with `spirit/testicle/called/script.js`, its `main()` handed a recording reporter, the provided node's tree and the mount rules beside one planted rule module, on the provided node and browser (an element test starts no process), on six real elements of testicle's and desk's faces and one planted script under `spirit/app/testicle/` with one check that never ends (planted in the provided node's tree, removed after): the processes the run asks to start, its time, and the verdicts as they come. One result per element keeps every gap between results under the run's 1 s.

## Requirements

- The run ends by itself, within four minutes, the hung script among its scripts.
- The whole run starts no node: it takes the one provided, and the provided node is never stopped: one node and one Chrome for the whole run, the provided ones. Counted on every platform: every process the run asks the job system to start, while it runs.
- The whole run starts no Chrome: it takes the one provided. Counted the same way.
- After the run the provided node answers, its `spirit/state/environment.json` as it was: nothing of it is touched.
- Each element is judged in its turn: the first while the run still goes, the second, and each of the four after the hung script: only a hung page is reloaded, and every result reaches testicle the moment the page knows it.
- The hung script is judged red: its one check that never ends is cut at 1.5 times the 60 ms the run is handed for it, and the run goes on.
- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `browser`, own `false` (it takes the node its runner hands it).
- No fixed sleep in the browser runner or its rule module `spirit/testicle/test/app/browser/mountRules/script.js`: each wait ends the moment the page has settled.


## Its contract (the runners of spirit/testicle/run/ have no part of their own)

The browser general test beside `spirit/app/manager/script.js`: it judges the scripts under `spirit/app/` and
below in a page, the page twin of `spirit/testicle/test/app/any/folderRules/script.js`. What holds for every page script is
`spirit/testicle/test/browser/pageRules/script.js`'s.

**Its rule module**: the runner runs `spirit/testicle/test/app/browser/mountRules/script.js`, which holds all its checks in one world. The module's own test is beside it, `test/script.js`.

    node spirit/testicle/run/browser/script.js [<script> ...]

Handed scripts, each in its reach is judged, its result reported for that script; handed none, every script under
`spirit/app/` the tree keeps.

### Requirements

Every element under `spirit/app/`, mounted alone with its app's server on, is red unless it loaded its own app's verbs and client by itself.

- Its reach: a script under `spirit/app/<name>/`, in no test folder.
- The one node its runner hands it, and the one browser its runner provides: a general test starts no lab node and no browser, under no condition; it starts neither; handed none, it is red. On that node the server of every app judged is turned on (spirit.app.active), where the app's folder holds one
  (`spirit/app/<name>/<name>.js`): a mountable server in the app's folder is mounted before the test; no page is opened before each of them answers its interface.
- Each script is opened alone on the mount page (`spirit/app/testicle/pages/mount.html`, at the address `pages.url` gives), `spirit.js` and that file. Whether
  it installs an element the page says, no code read.
- An element, mounted: `spirit/app/<name>/script.js` and `spirit/app/<name>/client/script.js`, each
  that the app's folder holds, stand on the page's spirit object as the app's verbs and client. On a bare page nothing else loaded them, so a missing one is red at 0.8: it leans on its
  mounter. One title, reported for each script.
- A script that installs no element, or an app with neither file, is said as a comment, never green.
- No made-up data: nothing is planted.

### Each app does what its own manifest says

Every judged app is read from its own `<name>.json`; no app's settings are written in this test. After the scripts, one face page on the same scratch node:

- Every app saying no `shell.mount: true` and not `node.run` is made active first, by the verb, else on its disc in the scratch run, so only its manifest can keep its tile away. The app selector mounted as boot.js mounts a shell, with no options, shows no tile of it.
- An app saying `shell.mount: true`: its `spirit/app/<name>/element.js` is there (red under its script if not), and, filed under that element.js when this run judges it, it mounted alone on its bare page.
- An app saying `node.run`: the app search as a pane lists it, as a dropdown pressed open does not, and its detail shows a Run button and no Activate.
- An app saying `node.mount: true` (with its server script there): its server, switched on in the scratch node, starts and answers its interface; and its folder `spirit/state/<name>/` holds only `node.json`, `cache/`, `data/` and, on Linux, `door.sock`.
- Each app's results are filed under its `<name>.js`, else its `element.js`, whichever the run judges; the app selector itself is not judged as drawn. When the world or this phase did not run, each check is said red.
- Not judged here: that an app saying `shell.mount: true` shows its tile, which would make every such app active on the scratch node.
