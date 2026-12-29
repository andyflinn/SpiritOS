# peerPost.js marks no admitted

Its test is `./script.js`, beside the file whose code it reads, its comments left out.

No code references "admit" or "hold": the traffic log's admitted mark is gone from peerPost, as from trafficLog,
arrivals and nodeStore.

## Requirements

- The code of `spirit/peer/post/script.js` names no admitted mark.
- The file is first shown read, its code still holding a line that is surely code, so a missing file or a stripper that ate the code is red, never a vacuous green.

## No route caching

A post carries no hints: the node sends none, and there is no hint signature. A peerPost on a scratch identity, its
request a hand that keeps the body (sealing off): `post()` handed hints sends a body with no `hints` and no `hintSig`.
The body leaves through the relay's one door as `{ call: 'spirit.relay.post', args }`; the checks read its `args`.

- A card ask that brought no card does not hold off the next: a node that seals its posts and holds no cipher
  key for a peer, its card asks taken by the relay and never answered, asks again on its second post; the first ask
  does not start a minute (ASK_AGAIN_MS) in which every post to that peer is refused 428 no cipher key.

- A relay's node card is kept on its contact row: a planted relay answers the card read (spirit.relay.card) with
  a node card built by spirit/nodeCard for its identity, services and payloadMax beside it in the same body; the relay's row then holds
  it (cardOf), and a process of its own reads the relay's cipher key from that row on disc (sealKeyOf). A card whose signature fails
  is not kept.
- A post as a stranger (a public ask: a card, a join by mail) goes at once, with no fixed wait of its own between asks
  to one relay; told 429 or busy 503 with `retryAfterMs`, it waits that long and asks again, while within its patience:
  product code holds no wait the relay does not ask for.
