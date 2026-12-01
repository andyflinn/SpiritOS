# spirit/bundle/entry/client/script.js — its own test

What a client knows of what a node's bundles hold (goal/G49.39, box v12): the rows of node.db's entry table, from the node's job
`spirit.bundle.entry`, each changed row, gone when deleted. No number names a row (Andy: *"ANY REFERENCE TO A BRANCH OTHER THAN BY
spirit-path is absolutely and profoundly IDIOTIC"*).

- In node, requiring `spirit/bundle/entry/script.js` brings this client, at `spirit.bundle.entry.client`.
- Beside the real `spirit.client` it makes its reads there: `row`, `rows`, `watch`, `keyOf`.
- A row is kept under `keyOf`: owner, newline, label, newline, path; as `{ owner, label, path }`, nothing else of what the job
  carried. Two paths of one bundle are two rows.
- A row naming no owner, no label or no path keeps nothing; a row gone is let go; a job of another id keeps nothing; `row` of no
  key answers null.
- `watch` hears each change by the row's key, undefined once gone, and nothing once released.
- `branch` is the rows' whole path, `spirit.bundle.entry/` and its table, with no node in it.

## What its test must try to break

A number kept or used as a key; a row kept without its path; a row of another job taken; a node level in the store path.
