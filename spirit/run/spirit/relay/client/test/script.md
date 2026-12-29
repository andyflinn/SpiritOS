# spirit/relay/client/script.js — its own test

What a client knows of a relay's branch; spirit.relay is a system branch in the tree. A relay's rows travel on its
members' stream and in sealed answers, never on a node's job stream, so it keeps none yet. It is the branch's other half,
the branch `spirit.relay` in the client's store. It runs beside the real `spirit/client/script.js`.

- In node, `spirit.requireScript('spirit/relay/script.js')` brings it, the one script that requires it, and it stands at
  `spirit.relay.client`.
- It puts out no reads of its own: no enumerable member.
- It keeps no rows: a job named `spirit.relay`, or one of the module `spirit.relay`, writes nothing into the branch.
- `handle(branch)` is that branch of the branch under the page's node: its `path`, and the rows it seats read back by `rows()`.
- `remote` is the row a job of the module `spirit.relay` last published; `watchRemote(fn)` hears each, and nothing once released.

## What its test must try to break

- A row of a node's job kept in the relay's branch; a handle on another branch or node; a watch that is not let go.
