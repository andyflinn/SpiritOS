# spirit/element/search/bundle/script.js

`spirit/run/spirit/element/search/bundle/script.js` is the bundle selector (goal/G41.14): a thin selector over its own list,
`spirit/element/search/bundle/list/script.js`, as `spirit/element/search/contact/script.js` is over the contacts. Its test is `./script.js`.

Andy, box: *"bundleSelector.js and bundleSelector/ folder, featuring a pane mode and a dropdown mode for displaying and
selecting bundle rows."*

## Requirements

- It registers `spirit.required.search.bundle.create(container, options)`, and `createBundleSelector` no more. Its root is
  appended to the container and answered (box v23: *"every element gets a container and appends itself"*).
- It answers its root at once, class `bundle-selector`, with nothing chosen: `.value` is `''` and `.row` is `null`.
- It loads what it uses itself (rule/26): on a bare page it requires `spirit/element/search/bundle/list/script.js` and draws
  that list into its root. Nothing of the old shell's list search is in it (goal/G40.8).
- A dropdown by default; `options.face: 'pane'` is the list itself, filling the box it is given, so the list's size is its pane's and not its rows' (the browser rule module `spirit/testicle/test/browser/searchPageRules/script.js`). `placeholder` and `columns` are handed
  to the list; `editable` is no option (goal/G41.26: the label is shown only).
- A pick sets `.value` to the bundle's owner and label, a newline between, and `.row` to the bundle `{ owner, label }`, no
  number (goal/G49.39), and says so with one bubbling `change`. A clear picks nothing.
- `refresh()` asks again.
- **Mounted for an app server** (goal/G41.25). Andy, box: *"the bundleSelector can be optionally configured with an
  <AppServerName> at mount-time"*. `options.owner`, the app server's dotted path, is handed to its list, which lists that
  server's bundles alone; without it, no owner, and every bundle.

## What its test must try to break

- The old factory still registered, or a root not appended to its container.
- A selector that counts on an element the page did not load, or on the old list search.
- A pick that leaves `.value` a number, or `.row` without the bundle.
- A pane that loses the editor's columns.
- An owner not handed to the list, or one handed when none was asked.
- A pane with tabs loads its detail (`spirit/element/search/bundle/detail/script.js`) when it is made, so a row pressed opens its tab at once, in the same turn: loaded on the first press, the tab opened late and hid a tab beside it that was being typed in (the agent element's form rules caught it).
