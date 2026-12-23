# peerPost.js marks no admitted

goal/G43.23, item 6 (after goal/G43.17). Its test is `./script.js`, moved here from the old nodeStore-noAdmitHold test of spirit/test (goal/G43.28): beside the file whose code it reads, its comments left out.

Andy, G43.17: *"Didn't i say remove ALL code referencing "admit" and "hold". it was a hair-brained scheme, and it HAS TO GO."* The box: *"admit/hold left (G43.17): the traffic log's admitted mark (peerPost, trafficLog, arrivals, nodeStore), heldActions in the contact row, chatClerver's held / contact.accept code, the preferences migration in client/shell.js."*

## Requirements

- The code of `spirit/peer/post/script.js` names no admitted mark.
- The file is first shown read, its code still holding a line that is surely code, so a missing file or a stripper that ate the code is red, never a vacuous green.

## The route caching goes (goal/G47.1, box v69)

*"A post carries no hints: the node sends none, the hint signature goes"*. A peerPost on a scratch identity, its request
a hand that keeps the body (sealing off): `post()` handed hints sends a body with no `hints` and no `hintSig`. Since
goal/G49.25 (the relay's one door) the body leaves as `{ call: 'spirit.relay.post', args }`; the checks read its `args`.

- A card ask that brought no card does not hold off the next (goal/G49.37): a node that seals its posts and holds no cipher
  key for a peer, its card asks taken by the relay and never answered, asks again on its second post; before the fix the first
  ask started a minute (ASK_AGAIN_MS) in which every post to that peer was refused 428 no cipher key.

- A relay's node card is kept on its contact row (goal/G49.37, box v9): a planted relay answers the card read (spirit.relay.card) with
  a node card built by spirit/nodeCard for its identity, services and payloadMax beside it in the same body; the relay's row then holds
  it (cardOf), and a process of its own reads the relay's cipher key from that row on disc (sealKeyOf). A card whose signature fails
  is not kept.
- A post as a stranger (a public ask: a card, a join by mail) goes at once, with no fixed wait of its own between asks to one relay; told 429 or busy 503 with `retryAfterMs`, it waits that long and asks again, while within its patience (goal/G49.75: no wait in product code the relay does not ask for).
