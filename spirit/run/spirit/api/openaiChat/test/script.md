# spirit/api/openaiChat — its tests

The chat completion api, `spirit.api.openaiChat` (goal/G49.47): the one api of this item. Judged on a scratch node at its one
door.

## Requirements

- An api with no pairing is not in the branch list, and a call to it is refused; with a default pairing it is listed; once its
  last pairing is deleted it leaves the list. It is worked out from the table, with no switch of its own.
- Its one verb is `complete {offer?, body}`. A process loads the branch's script and calls it; what it resolves to is
  `{status, body, cost, finished}`: the provider's status, its whole answer as text, the cost, whether it finished whole.
- It asks the named row's url, or the default row's, for a chat completion with that row's model and key, on this machine
  too. Cost is the tokens counted at the row's prices per million, added to the pairing's and the provider's totals,
  which stay when a pairing is deleted. A request of 200 KB goes whole.
- A provider's refusal comes back as it is, the provider flagged unusable; no key is ever in an answer.

## What its test must try to break

- An api that stays listed or answers with no provider behind it.

## Known

- What the door itself sends while it streams is settled in the build and brought to Andy: no test on it here.
- The proxy's memory report has no named place yet: not judged here.
