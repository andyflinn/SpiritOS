# spirit.provider: the accounts with outside services

The `spirit.provider` branch holds the node's providers (goal/G49.47): each an account with an outside service, its url and its secrets, a row of node.db's provider table. The `spirit.provider.offer` branch, in `offer/`, holds the pairings: one api (a folder under spirit/api/) with one provider row, that pairing's settings and a default mark; each api has one default row.

A provider with refuseMultipleRequests takes one request for work at a time: while one is at it, another is refused provider-busy, whoever asks; a GET, such as a model list, passes.

It keeps no cost and no model: a caller names its model in the body it sends.

A secret goes in and never comes out. Every verb has its <verb>.json beside script.js. The owner's alone in this item: nothing here is for a relay.
