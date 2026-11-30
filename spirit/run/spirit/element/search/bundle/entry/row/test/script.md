# spirit/element/search/bundle/entry/row/script.js

`spirit/run/spirit/element/search/bundle/entry/row/script.js` is one bundle entry as a row element: a bundle and one path, a
branch's (`spirit.fs`) or a branch's and one verb (`spirit.fs.read`) (goal/G41.14, the branch row; goal/G49.39, box v12). The entry
list draws its rows with it. Its test is `./script.js`.

Andy: *"ANY REFERENCE TO A BRANCH OTHER THAN BY spirit-path is absolutely and profoundly IDIOTIC"*, *"wsl wins, and it is
equivalent to what exists without the fucking numbers"*.

## Requirements

- It loads what it uses itself (rule/26): `spirit/element/row/script.js` and `spirit/element/armingButton/script.js`, and the
  entry branch's interface, `spirit/bundle/entry/script.js`, which brings its client; no client script asked by itself.
- It registers `spirit.element.search.bundle.entry.row.create(row)`: a row element of kind `entry`, keyed by its bundle's owner
  and label and its path, newlines between; its row is `{ owner, label, path }`, no number.
- Its fields are `path` and `delete`, in that order (Andy, box: *"armingButton 'Delete'"*). The path is drawn escaped; delete is
  a button naming its action.
- Mounted, its Delete is an arming button; its second press asks `spirit.bundle.entry.delete({ owner, label, path })` and nothing
  else.
- A row's bundle and path are its key and never change: another entry's row reaching the page changes nothing here.
- The node's entry rows come on the entry branch's own job, `spirit.bundle.entry`, `{ row }` and `{ row, gone: true }`, taken by
  its client: kept under owner, label and path, published again kept once, gone taken out; the bundle job's rows, another job's,
  and a row missing its owner, label or path write nothing.

## What its test must try to break

- A part counted on that the row did not load itself.
- A number in its key, its row or its delete.
- A path drawn unescaped.
- A Delete that asks before its second press, or asks anything but owner, label and path.
- A row kept twice, kept from another job, or kept without its whole key.
