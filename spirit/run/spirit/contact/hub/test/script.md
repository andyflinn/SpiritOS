# hub.js decodes no packet itself

goal/G43.23, item 8. Its test is `./script.js`: hub.js's code read with its comments left out.

The box: *"hub.js decodes packets itself, against the one decoder (G16.5)."* G16.5, Andy: *"yes. we fix redundant code now."* The one decoder is `arrivals.js` `envelopeOf`; the old oneDecoder test judged it (deleted in the KILL! commit e9c6cb8c), and did not see hub.js's `packet.decode` of a relay's answer.

## Requirements

- hub.js's code has no `packet.decode`, nor any other `decode(` of its own (a TextDecoder's `decoder.decode` is bytes and aside).
- The world: hub.js is there and its code, comments left out, still holds `packet.encode`; `arrivals.js` exports `envelopeOf`.

## The route caching goes (goal/G47.1, box v69)

*"A post carries no hints: the node sends none"*. A scratch node that once heard a route for a peer (planted while the
store still takes one): `chooseRoute` for that peer, named by no relay, answers the first relay held and no hints.

## Forgetting a contact revokes all its grants (goal/G47.4, Q3)

Andy: *"When you forget a contact, should the node revoke all of its grants at once?"* *"yes. it should."*

- On a scratch node with an identity of its own, a kept contact holding two grants is forgotten through the hub's
  forget: it answers 200, forgotten.
- Then the node's grants table holds no grant of that key.
- Another key's grant stands.

## 😏 faceable, and the star from ownership alone (goal/G47.4, box v33)

Box: *"the star is shown as before on nodes and relays and is set only by true ownership (the signed card names this node
as owner); no button or verb changes it"*, *"😏 is the row field faceable, set by the new verb contact.faceable {key,
faceable}, for a relay this node holds a seat on only; it does what own did"*, *"contact.own goes"*. On a scratch node with
a seated relay, a relay with no seat, and two nodes whose signed cards name this node and nobody:

- the hub has a handler named for faceable, and no handleOwn;
- the seated relay takes 😏 (200) and its row says faceable;
- the relay with no seat, and a node (even one whose card names this node), are refused 😏 (a 4xx);
- 😏 always comes off;
- the node whose card names this node has the star with no verb asked; the one whose card names nobody has none.

## The owner's own node lets his join by email through (goal/G49.37)

The box: *"the owner's own node lets his join by email through: its own check ... passes the owner, known by the card's
ownerKey"*. On a node seated on no relay, its router a stand-in: a card saying no sendMail whose ownerKey is this node's own lets
the join through to the relay; the same card with another ownerKey is still refused, "this relay sends no mail, so it takes no
join".

## The partners' ranking goes (goal/G49.43, point 16)

The box: *"hub.js's ranking of rows viaPartner, left from before partners went (goal/G22.6), goes."* The code of
`spirit/contact/hub/script.js`, its comments aside, names no `viaPartner`.
- **Leaving a relay clears this node's seat at once**: the relay is told (remove.peer) behind it, and its answer is never waited for; a relay that never answers holds nothing up (goal/G49.75). A join hands the router the relay's card this node already holds, so it is not fetched again.
