# spirit/peer/server/script.js — its own test

The peer branch's node work, which lives at spirit/<branch>/server/script.js and hands its verbs' answers to the scan:
`verbs(node)`, an answer `{ handler }` for each verb of the old-shape branch's `spirit/peer/script.js`, over the hub and
the router, mounted under its own word, peer; the same on a relay. What each answer does is judged on the testicle-provided node, at
its one door, against the verb's own description, `spirit/peer/<verb>.json`. The peers are keys made by the test; the
relays are the provided node's own list, read from its contact search. The keys acquired are forgotten again after the suite.

## Requirements

- `spirit.requireScript` of its path hands back `{ verbs }` and nothing else.
- On a node, `verbs(node)` hands an answer for each verb `spirit/peer/script.js` declares and for no other, each with its
  handler, a function, and no request or reply of its own: those are its `<verb>.json`'s, the one place, which the node
  sets; on a relay (`spirit.IS_RELAY`) the same answers.
- **acquire** (`acquire.json`): a key into the contacts with its label, 201 `{ publicKey, publicLabel, keep: true }`, contact.get
  then showing it kept under that label. Refused 400 without a publicKey, for a publicLabel that breaks the name rule, and for
  this node's own key.
- **post** (`post.json`): to a peer no relay can reach, and via a relay that does not name it, refused 503.

## What its test must try to break

- A verb of the branch with no answer, or an answer for a verb the branch does not declare; on a relay, an answer missing or one more than on a node.
- An answer that does not do what its description says; this node's own key acquired.

## Known

- Where acquire found a key is written on its row, which no verb answers; a delivered post needs a seat on a relay: not here.

## Judged in the start/stop suite

Nodes are started and stopped only in the start/stop suite. The checks of two scratch nodes on a scratch relay, which
restart A and stop B, run in spirit/testicle/restart/test/script.js, judging this script; what is written about them
here holds.
