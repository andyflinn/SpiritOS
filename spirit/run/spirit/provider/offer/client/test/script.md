# spirit/provider/offer/client/script.js — its own test

The branch's client on a page.

- It stands at `spirit.provider.offer.client`, with `row`, `rows`, `watch` and `branch`.
- A row the node adds reaches `row(id)` and `rows()`.
- `watch(fn)` is told a changed row with its id.
- A row deleted on the node is gone from it.

## What its test must try to break

A change that never arrives; a secret in a row; a deleted row kept.
