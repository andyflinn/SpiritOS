# spirit/element/search/provider/offer/detail/script.js — its own test

One pairing, edited.

- `create(host, { id, title, close })` shows the label to edit and the api, and tells `title` its icon and label.
- A label changed and left is saved.
- The pairing deleted on the node calls `close`.
- `destroy` empties the host.

## What its test must try to break

An api that can be edited; a label lost; a detail left open on a row that is gone.
