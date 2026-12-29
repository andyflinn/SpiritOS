# spirit/net/client/script.js — its own test

What a client knows of the net branch: every branch has a client cache manager, and this is the net branch's. It runs as it does, in a window of its own beside the real
`spirit/client/script.js`, which it writes into; in node it comes with its branch's interface, `spirit/net/script.js`, the one script that requires it.

net.fetch answers one fetch the node made for the caller, not a row anyone reads again.

- In node, requiring `spirit/net/script.js` brings it, and it stands at `spirit.net.client`.
- Run beside spirit.required.spirit.data it makes its branch there; it has no reads yet.
- **It keeps nothing, and names no branch**: it adds no translator, and a job of every kind the node streams, and a
  rename, leave its branch's cache empty.

## What its test must try to break

- The branch made under another name, so requiring `spirit/net/script.js` leaves nothing at `spirit.net.client`.
- A translator or a branch added here that keeps rows another branch keeps.
