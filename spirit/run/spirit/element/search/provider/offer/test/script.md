# spirit/element/search/provider/offer/script.js — its own test

The pairing search, over its list.

- `create(container, options)` puts its root in the container and answers it; with no face it is a dropdown, its `value`
  empty and its `row` none.
- `ofApi` and `provider`, set by the mounter, narrow what is offered.
- A pick sets `value` to the pairing's id and `row` to its row, with one change on the root.
- `destroy` takes it out of its container.

## What its test must try to break

A pairing offered outside the mounter's filter; a pick that hands no id; two changes for one pick; a root left behind.

Asked of a scratch node and headless Chrome: two providers, one of them serving the chat api with one pairing.
