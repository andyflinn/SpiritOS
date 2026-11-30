# spirit/element/search/bundle/list/script.js

`spirit/run/spirit/element/search/bundle/list/script.js` is the bundle list (goal/G41.14), as
`spirit/element/search/contact/list/script.js` is the contacts list: the probabilitySearch the bundle selector draws, pane or
dropdown. Its test is `./script.js`.

Andy, box: *"bundleSelector.js and bundleSelector/ folder, featuring a pane mode and a dropdown mode for displaying and
selecting bundle rows."* It is a view of the node's bundles as the bundle branch's client keeps them (`spirit/bundle/client/script.js`),
kept current by the node's stream, so every list of bundles on a page shows the same rows (Andy: *"EVERY FUCKING element MUST
FUCKING LISTING to anything that changes their data set"*). A bundle is known by its owner and its label, a newline between; no
number names one (goal/G49.39, box v12; Andy: *"wsl wins, and it is equivalent to what exists without the fucking numbers"*).

## Requirements

- It loads what it uses itself (rule/26): `spirit/element/search/script.js`, `spirit/element/search/bundle/row/script.js` and
  the bundle branch's interface, `spirit/bundle/script.js`, which brings its client; no client script asked by itself.
- It registers `spirit.element.search.bundle.list.create(host, opts)`, answering `{ list, refresh(), destroy() }`.
- It draws one probabilitySearch into `host`, and fills it as soon as it is drawn.
- `opts.face`, `opts.placeholder`, `opts.all` and `opts.pick(row, key)` are handed on, as probabilitySearch's.
- Its search asks `spirit.bundle.search({ text })` through the spirit object, the text trimmed, and answers as a reply,
  `{ items, more }`. An empty answer is an empty list.
- It hands its search no `matched()`: the whole row is matched (goal/G41.28).
- Each row is a bundle row element of that bundle, `{ owner, label }`.
- By default its columns are the label, then the owner (goal/G41.25). `opts.columns` names the row's fields it shows, in order.
  No row edits its label (goal/G41.26: *"the Label should now just be an output"*), so a list asked for `editable` hands its rows
  none.
- `refresh()` and `destroy()` reach the search element; `.list` is it.
- Its probabilitySearch's `data` is a handle on the bundle branch's rows as its client keeps them.
- A picked bundle is shown by its label (the list's `name(row)`; Andy: *"the bundleSelector shows a fucking number is selected
  instead of the fucking label or the bundle."*).
- **Made for an app server** (goal/G41.25), `opts.owner` the app server's dotted path (goal/G49.39): its search asks
  `spirit.bundle.search({ text, owner })`, and of the bundles the page holds it offers that owner's alone, as the real
  `probabilitySearch.order` judges its state. Without it, its search names no owner and it offers every bundle.

## What its test must try to break

- A part counted on that the list did not load itself.
- A search asked anywhere but `spirit.bundle.search`, or with its text wrong.
- A number anywhere in a row, a key or a pick.
- A `matched()` handed to its search.
- Columns or editing handed to a dropdown that did not ask for them.
- A list made for an app server that offers another owner's bundle the page holds, or one made for none that hides any.
