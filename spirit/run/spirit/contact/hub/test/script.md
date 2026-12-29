# hub.js decodes no packet itself

Its test is `./script.js`: hub.js's code read with its comments left out.

hub.js keeps no redundant decoding: the one decoder is `arrivals.js` `envelopeOf`, and hub.js decodes no packet, a relay's answer included, itself.

## Requirements

- hub.js's code has no `packet.decode`, nor any other `decode(` of its own (a TextDecoder's `decoder.decode` is bytes and aside).
- The world: hub.js is there and its code, comments left out, still holds `packet.encode`; `arrivals.js` exports `envelopeOf`.

## No route caching

A post carries no hints: the node sends none. A scratch node that has heard a route for a peer (planted while the
store still takes one): `chooseRoute` for that peer, named by no relay, answers the first relay held and no hints.

## Forgetting a contact revokes all its grants

When a contact is forgotten, the node revokes all of its grants at once.

- On a scratch node with an identity of its own, a kept contact holding two grants is forgotten through the hub's
  forget: it answers 200, forgotten.
- Then the node's grants table holds no grant of that key.
- Another key's grant stands.

## 😏 faceable, and the star from ownership alone

The star is shown on nodes and relays and is set only by true ownership (the signed card names this node as owner); no button
or verb changes it. 😏 is the row field faceable, set by the verb contact.faceable {key, faceable}, for a relay this node holds a
seat on only. There is no verb contact.own. On a scratch node with
a seated relay, a relay with no seat, and two nodes whose signed cards name this node and nobody:

- the hub has a handler named for faceable, and no handleOwn;
- the seated relay takes 😏 (200) and its row says faceable;
- the relay with no seat, and a node (even one whose card names this node), are refused 😏 (a 4xx);
- 😏 always comes off;
- the node whose card names this node has the star with no verb asked; the one whose card names nobody has none.

## The owner's own node lets the owner's join by email through

The owner's own node lets the owner's join by email through: its own check passes the owner, known by the card's ownerKey.
On a node seated on no relay, its router a stand-in: a card saying no sendMail whose ownerKey is this node's own lets
the join through to the relay; the same card with another ownerKey is still refused, "this relay sends no mail, so it takes no
join".

## No partners' ranking

hub.js ranks no rows viaPartner. The code of
`spirit/contact/hub/script.js`, its comments aside, names no `viaPartner`.
- **Leaving a relay clears this node's seat at once**: the relay is told (remove.peer) behind it, and its answer is never waited for; a relay that never answers holds nothing up. A join hands the router the relay's card this node already holds, so it is not fetched again.
