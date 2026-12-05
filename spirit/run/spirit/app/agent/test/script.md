# spirit/app/agent/script.js

The agent's branch at the app's top (goal/G43.27, requirements 1, 3 and 4). Its test is `./api.js`: the tree read as it
is, comments stripped; the tree before the move is commit 8baa09c3.

Andy: *"spirit/app/<name>/ folders are now ALMOST the same shape as spirit/jobs/ and other system api-branches, EXCEPT, api.js sits in a folder ./api.js"*, *"i think the shape needs alignment."*

## Requirements

- **1. The agent's branch sits at the app's top.**
  - `spirit/app/agent/script.js` is in git, with provider, model, persona and job, and the publisher's subscribe and
    unsubscribe (goal/G43.32; Andy: *"for now, it needs to declare them in api.js"*).
  - The agent's old api folder is gone, and no app keeps an `./api/` folder.
- **3. One `<verb>.json` per verb.** Each of the four verbs has its `<verb>.json`, with a description, as `spirit/job/get.json` has.
- **4. No file names the agent's old api folder.**

## On the provider system (goal/G49.48)

Judged on a scratch node with the agent on, against a stand-in provider.

- The agent's verbs are `model`, `persona`, `job`, `subscribe`, `unsubscribe`; there is no `provider`.
- `model {op: 'fill', provider}` asks that provider, and no other, for its models; with no `provider` every provider of
  the chat api is asked. It answers `{added, removed, failed}` (box point 11). A model row keeps `offer`, the pairing it
  came from, and is shown with `offerIcon`. A model no longer listed is removed; a provider that lists none takes none
  away. A deleted pairing's models stay until the next fill, also one that finds no chat provider left.
- A provider that refuses, or whose list is not in within a few seconds, is named in `failed` with why, its models kept.
  A fill in which none answered, or one naming no provider of the chat api, is refused `provider-failed`.
- A model keeps `task`, the provider's word for its task, empty when it names none, written by Ask, and shown with a
  searched row. An agent table made before `task` gets the column at start, its rows kept.
- A persona and a job take `model`; naming `provider` is refused.
