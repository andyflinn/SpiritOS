# The app cache holds the node's app rows as the node sends them

Its test is `./script.js`: a real Chrome on a scratch node's face page. The app list is drawn in tiles mode, then the node's `apps` job replaces the rows the page holds (a label written through `app.label`), and the rows the page holds are judged against the row `spirit/app/manager/script.js` makes. The old `run` and `runOnly` went with goal/G49.31 and G49.32 (box v9: *"the app manager's rows: cgi in place of run; runOnly goes"*).

## Requirements

- Every row the app cache (`spirit.app.client`) holds once the `apps` job has come carries the node row's fields and no other: `key`, `label`, `icon`, `active`, `intrinsic`, `nodeMount`, `nodeRemote`, `cgi`, `shellMount`, `branch` (named `api` until goal/G49.45); no `run`, `runOnly` or `shell`.
- A cgi app's row says `cgi` true; its detail shows Activate, a cgi app being switched on like any other (goal/G49.31).
- The tiles draw apps before the job and show an app's new label once the job has reached the page; an app's detail shows Activate.
- The apps are found in the tree by their manifest.json and folders (goal/G49.29), never by name.

## spirit.app's own rules (moved here from spirit/client/test/script.md, goal/G47.1)

- On `spirit.app`, Andy: *"the helpes must not be words there either, this goes for all spirit.app contained objects."* No function on it, or on an app it holds, is a word. `FS` is left out: it is every branch's, and an app cannot land inside it. So are the auto-verbs every bound branch has (goal/G47.5), as `spirit/server/app/verbs/script.js` lists them, `debug`, `listener`, `remote`, `subscribe` and `unsubscribe`: and `verb`, which `spirit.js` binds on every branch to ask the node for that branch's verbs: they are its verbs, not helpers; the test takes the five from the file. No app in it has a `createApp`; monitor's is its `element.js`.
