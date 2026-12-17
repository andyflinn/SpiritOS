# spirit/element/search/app/list/script.js — its own test

The app list, a drop-in element (goal/G43.2), the list the app selector (`../app.js`) draws: a view of the app branch's
cache, asked of `app.search`. Owed since the rule *"every production script has its own test"* (goal/G47.1, box v72);
until now judged only through its selector (`../../test/script.js`). Mounted alone in a real Chrome on a scratch node's face
page; what each face must list is read from each `spirit/app/<name>/<name>.json`.

- As a pane it lists the apps that belong to no other app: an app with more than one name after `spirit.app` (`spirit.app.testicle.job.publishdata`) is left out by default, and a toggle *"jobs of apps"*, off at the start, shows them (Andy, goal/G49.60: *"if a job belongs to an app ... have a filter for them that by default doesn't list them"*). Tiles and the desktop are as they were.
- It loads through `spirit.requireScript` and stands at `spirit.element.search.app.list`.
- `create(host, opts)` answers `{ list, refresh, destroy }`; as a pane it lists every app of the tree; it asks `app.search` with a search string and nothing more (Andy, box: *"no filters, just a search
  string"*).
- A pane row: icon, label, and the active cell at its end (*"with the (de)activate buttons at the end of each row"*).
- A press hands the row and its key to `pick`; `refresh` asks again; `destroy` leaves its host empty.
- Tiles: only the active apps with a face, `element/script.js` (goal/G49.29; goal/G43.20; Andy: *"MAKE SURE aN APP WITHOUT
  shell:mount NEVER SHOWS A FUCKING TILE!"*, and *"in :tiles mode, only activated apps will appear."*): a face app switched off has no tile, so the test needs one of each.
- A dropdown: apps of the tree, icon and label only (no app only runs since goal/G49.32) (*"the appSelector will only show icon and
  label in the list."*).
- The server filter hidden by default, shown by `servers: true` (goal/G43.18, Q4); the jobs-of-apps toggle stands in every pane.

Not tried here: the refresh on a forgotten branch (a connect's `forget`, goal/G41.3).

## What its test must try to break

A tile for an app without a face, or for one switched off; something not an app of the tree in a dropdown; the active cell in a dropdown.
