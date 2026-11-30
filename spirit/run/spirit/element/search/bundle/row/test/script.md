# spirit/element/search/bundle/row/script.js

`spirit/run/spirit/element/search/bundle/row/script.js` is one bundle as a row element (goal/G41.14), as
`spirit/element/search/contact/row/script.js` is one contact. The bundle list draws its rows with it. Its test is
`./script.js`.

Andy, box: *"these shell elements must follow the design pattern of the contactSelector, with a sibling folder for a
list.js and a row.js script to fit within the probabilitySearch framework."*

## Requirements

- It loads what it uses itself (rule/26): `spirit/element/row/script.js` and the bundle branch's interface,
  `spirit/bundle/script.js`, through `spirit.requireScript`; no arming button (Delete is the bundle detail's, goal/G41.32), and
  no client script of its own.
- It registers `spirit.element.search.bundle.row.create(row)`: a row element (`spirit/element/row/script.js`) of kind `bundle`,
  keyed by the bundle's owner and label, a newline between; its row is `{ owner, label }`, no number (goal/G49.39, box v12;
  Andy: *"ANY REFERENCE TO A BRANCH OTHER THAN BY spirit-path is absolutely and profoundly IDIOTIC"*).
- Its fields are `label` and `owner`, in that order (goal/G41.25: the owner *"displayed right after the bundles label"*). The
  owner is drawn escaped, as the bundle names it, and never as an input: *"the owner field can never be changed after a bundle
  is added"*. The label is drawn escaped.
- **The label is shown only** (goal/G41.26, Andy: *"bundleSelector:pane mode the Label should now just be an output, field: A
  bundles label is determined when it's added, and cannot be modified."*): mounted, with the old `editable` option or without
  it, the label cell shows the label, escaped, and holds no input; the row asks the node no set, ever.
- Owner and label are its key and never change, so another bundle's row reaching the page changes nothing here.
- No Edit and no Delete (goal/G41.32): a row pressed is the selector's, Delete is the bundle detail's.
- The node's bundle rows come on the bundle branch's own job, `spirit.bundle`, `{ row }` and `{ row, gone: true }`, taken by its
  client (`spirit/bundle/client/script.js`), which comes with the interface the row requires. A row published is kept under its
  owner and label, published again is kept once, gone takes it out; the entry job's rows, another job's, and a row with no owner
  or no label write nothing.

## What its test must try to break

- A part counted on that the row did not load itself.
- A number in its key or its row.
- A label or an owner drawn unescaped; an owner given an input.
- A label given an input, or a set asked of the node.
- An Edit or a Delete drawn on the row.
