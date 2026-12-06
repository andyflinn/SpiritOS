# spirit/api/openaiChat — its tests

The chat completion api, `spirit.api.openaiChat` (goal/G49.47): the one api of this item. Judged on a scratch node at its one
door.

## Requirements

- An api with no pairing is not in the branch list, and a call to it is refused; with a default pairing it is listed; once its
  last pairing is deleted it leaves the list. It is worked out from the table, with no switch of its own.
- `models {offer?}` (goal/G49.48) asks the named row's url, or the default row's, for its model list with its key, and
  answers `{status, body, finished}`, the body the list as the provider sends it.
- Its verbs are `complete` and `models`. `complete {offer?, body}`: A process loads the branch's script and calls it; what it resolves to is
  `{status, body, finished}`: the provider's status, its whole answer as text, whether it finished whole. No cost.
- It asks the named row's url, or the default row's, for a chat completion with that row's key, on this machine too. The
  body goes as the caller gave it, the model among it; none is put in and nothing is added. No total is kept. A request of
  200 KB goes whole.
- Thinking (goal/G49.54, box v9): `complete.json` says the body's `thinking {effort?, budget?}` and the reply's `thinking`. A row of
  no plugin is never sent a thinking field or a budget: effort on goes as reasoning_effort medium, off sends nothing, a name the
  default list (off, on) does not hold is refused naming the effort; the reply's thinking is empty, and a chat with no thinking is
  sent exactly as before.
- A provider's refusal comes back as it is, the provider flagged unusable; no key is ever in an answer.

## What its test must try to break

- An api that stays listed or answers with no provider behind it.

## Known

- The box also has the proxy wait as long as a provider takes, past 5 minutes (goal/G49.48): no test of that length here.

- What the door itself sends while it streams is settled in the build and brought to Andy: no test on it here.
- The proxy's memory report has no named place yet: not judged here.
