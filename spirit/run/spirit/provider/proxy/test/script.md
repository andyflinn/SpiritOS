# spirit/provider/proxy/script.js — its own test

`proxy(rootDir, send)` over a temp run root, with a stand-in provider on this machine.

- A call to an api with no pairing is refused `api-inactive`; one naming a pairing not of the api, `no-such-offer`.
- A call goes to the url on the pairing's provider row with the api's path and the row's key, and its answer comes back
  in pieces that make `{status, body, finished}`, then `done` naming the rows.
- A failed answer marks the provider unusable, a good one clears it; a provider not reached is refused
  `provider-unreachable`.
- No message to the node carries the key. After each call it says what it holds in memory.

## What its test must try to break

A key in a message; an answer not whole; a mark not cleared; a call with no pairing sent anywhere.

## One request at a time (goal/G49.49, box point 13)

- At a provider whose row has `refuseMultipleRequests`, while one request for work (any but a GET) is there, a second is
  refused `provider-busy` and never sent, through any of its pairings; at a provider without it both land.
- A model list passes meanwhile.
- No queue: the refused one is not sent later; once the first has ended, or the provider dropped it, the next lands.
