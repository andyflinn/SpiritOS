# spirit/job/peerbranchsearch/client/script.js — its own test

What a client knows of the peer branch search job: nothing of its own, a branch with no reads.

- It loads in node and hands an object.
- It keeps no `keep`, `status`, `watch` or `branch`.

## What its test must try to break

A read added to a branch that has none.
