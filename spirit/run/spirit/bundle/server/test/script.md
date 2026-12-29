# spirit/bundle/server/script.js — its own test

The spirit.bundle branch's node work, which lives at spirit/<branch>/server/script.js and hands its verbs' answers to the scan:
`verbs(node)`, an answer `{ handler }`
for each verb of `spirit/bundle/script.js`, over the owner's allow-table (`spirit/grant/auth/script.js`), one operation per verb;
the same on a relay. The verbs are read
from the branch's script; what each answer does is judged on a scratch node, at its one door, against the verb's own
description, `spirit/bundle/<verb>.json`. The app server it names is read from the node's app search.

## Requirements

- `spirit.requireScript` of its path hands back `{ verbs }` and nothing else.
- On a node, `verbs(node)` hands an answer for each verb `spirit/bundle/script.js` declares and for no other, each with its handler, a function, and no request or reply of its own: those are its `<verb>.json`'s, which the node sets (the
  one place); on a relay (`spirit.IS_RELAY`) the same answers.
- NO NUMBER NAMES A BUNDLE: a bundle is known by its owner and its label, a label unique per owner and never changed; nothing asked or
  answered carries a number, and a number given is no argument (no-such-argument).
- **add**: a node-owned bundle. Refused: a label node already has (label-taken), an empty label, an owner naming an app server
  (not-node-owned).
- **get** by owner and label: owner and label; a label the owner has none of is no-such-bundle.
- **search**: with no words every bundle, `{ items, more }`, keyed and labelled without a number; by text the bundle its words name
  first; an owner narrows it to that owner's bundles.
- **delete** by owner and label: the bundle and every entry of it (`spirit.bundle.entry`), the other bundle kept; a label not held is
  no-such-bundle.

## What its test must try to break

- A verb of the branch with no answer, or an answer for a verb the branch does not declare; on a relay, an answer missing or one more than on a node.
- An answer that does not do what its description says; a number anywhere; an entry left in a deleted bundle.
