# spirit/contact/server/script.js — its own test

The spirit.contact branch's node work (goal/G49.25, Q5; Andy: *"WHY THE FUCK WOULD IT NOT???"* to *"Does a branch's node work
live at spirit/<branch>/server/script.js, handing its verbs' answers to the scan"*): `verbs(node)`, an answer `{ handler }`
for each verb of `spirit/contact/script.js`, over this node's one table, its hub and its router; the same on a relay, which is a node (goal/G49.37). Owed since the
rule *"every production script has its own test"* (goal/G47.1, box v72). The verbs are read from the branch's script; what each
answer does is judged on a scratch node, at its one door, against the verb's own description, `spirit/contact/<verb>.json`.
The people are keys made by the test; the relay is a scratch relay (`scratchRelay`), put on the node's list by its own add.

## Requirements

- `spirit.requireScript` of its path hands back `{ verbs }` and nothing else.
- On a node, `verbs(node)` hands an answer for each verb `spirit/contact/script.js` declares and for no other, each with its handler, a function, and no request or reply of its own: those are its `<verb>.json`'s, which the node sets (goal/G49.42, the
  one place); on a relay (`spirit.IS_RELAY`) the same answers.
- **add**: the scratch relay by its url once its card answers, a contactLink `{ url, relayKey }`, the key the relay's own; a url whose
  relay gives no card is 502.
- **block**: a key with no row gets one, named by publicLabel, `{ publicKey, keep, blocked: true }`; this node's own key is 400.
- **get**: a contactRow `{ key, person }`, the person with every field its description names; a relay's row also its relay row and
  report; a key with no row is 404.
- **search**: a contactPage `{ items, more }`, each label the row as JSON with its name and its flags, booleans; the relay and blocked
  yes-filters answer those rows alone.
- **unblock**: the block off and nothing more, a person never added staying out of the contacts; **accept**: kept and
  unblocked; **label**: `{ publicKey, myLabel, caption }`, the caption the name, an empty one writing the
  peer's public label as yours (goal/G49.37: no empty label is kept). Each refuses this node's own key, 400.
- **faceable**: on, 403 not-a-relay for a person's row and 403 no-seat for a relay with no seat; off, `{ key, faceable: false }`.
- **claim**: on the relay's row, the relay's own answer under its status, with `mine`; a key naming no relay row is 404, at one door with face and join (goal/G49.11).
- **face**: on the relay's row, the relay's refusal for a node it holds no email of; a key naming no relay on the list is 404.
- **join**: by email at a relay that sends no mail, the relay's own refusal under its status; a key naming no relay row is 404.
- **leave**: a relay this node holds no seat on is 404.
- **forget**: a person out, `{ publicKey, forgotten: true, stillBlocked: false }`, get then 404; a blocked key keeps its row,
  blocked, `stillBlocked: true`; a relay's row taken off the list; this node's own key is 400.

## What its test must try to break

- A verb of the branch with no answer, or an answer for a verb the branch does not declare; on a relay, an answer missing or one more than on a node.
- An answer that does not do what its description says; this node's own key blocked, forgotten or relabelled.

## Known

- A seat (claim with an invite, join with a mailed code), a face, and leave's yes need a relay that mails and invites: not here.
