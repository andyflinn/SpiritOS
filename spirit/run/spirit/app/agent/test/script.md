# spirit/app/agent/script.js

The agent's branch at the app's top (goal/G43.27, requirements 1, 3 and 4). Its test is `./api.js`: the tree read as it
is, comments stripped. The tree before the move is commit 8baa09c3; the check that read its api.js judged history alone, which a suite tree does not hold, and is gone (goal/G49.75).

Andy: *"spirit/app/<name>/ folders are now ALMOST the same shape as spirit/jobs/ and other system api-branches, EXCEPT, api.js sits in a folder ./api.js"*, *"i think the shape needs alignment."*

## Requirements

- **1. The agent's branch sits at the app's top.**
  - `spirit/app/agent/script.js` is in git, with a verb for each action of persona, model and job (goal/G49.50,
    below). `subscribe` and `unsubscribe` are not its own: the app server has them, described in
    `spirit/server/app/verbs` (goal/G49.68).
  - The agent's old api folder is gone, and no app keeps an `./api/` folder.
- **3. One `<verb>.json` per verb.** Each verb has its `<verb>.json`, with a description, as `spirit/job/get.json` has.
- **4. No file names the agent's old api folder.**

## On the provider system (goal/G49.48)

Judged on the node its runner provides with the agent on (goal/G49.70), its agent table new: the agent is switched off and its server waited out, the planter takes agent.db aside, and the agent is switched on; the checks of a table made before a column switch the agent off, change agent.db and switch it on, so "at start" is the agent server's start; at the end the agent is switched off again, the table put back, and the pairings, the providers and the old default pairing put back through their verbs. The node itself is never stopped or restarted (goal/G49.75). Against a stand-in provider; a provider too slow holds its list until the fill has answered.

- There is no `provider` verb.
- `model.fill {provider}` asks that provider, and no other, for its models; with no `provider` every provider of
  the chat api is asked. It answers `{added, removed, failed}` (box point 11). A model row keeps `offer`, the pairing it
  came from, and is shown with `offerIcon`. A model no longer listed is removed; a provider that lists none takes none
  away. A deleted pairing's models stay until the next fill, also one that finds no chat provider left.
- A provider that refuses, or whose list is not in within 60 s, is named in `failed` with why, its models kept.
- One Ask at a time, all providers or one: a second while one is in flight is refused at once, 409 `already-in-flight`, the seconds left in its words and in `extra.seconds` (Andy, 2026-12-24).
- With the agent's DEBUG on, Ask waits a hundredth of that, 600 ms, so a silent provider is named failed in under a second (Andy, 2026-12-24, Q78).
  A fill in which none answered, or one naming no provider of the chat api, is refused `provider-failed`.
- A model keeps `task`, the provider's word for its task, empty when it names none, written by Ask, and shown with a
  searched row. An agent table made before `task` gets the column at start, its rows kept.
- A persona takes `model`; a job takes none (goal/G49.51, box v15, point 2): a job's add or set naming a model is refused. Naming `provider` is refused for both.

## One verb per action (goal/G49.50, box v2)

Andy: *"ASSERT THAT THIS OP SHIT IS ILLEGAL. THEN WE GO ... FIX THEM ALL"*.

- For each table `persona`, `model`, `job`: `<table>.add`, `.set`, `.delete`, `.get`, `.search`; and `model.fill`, `job.run`.
- Each declares in its own `<verb>.json` its request, field by field, and its reply:
  - `add {icon, label, fields?} -> {id}`; `model.add` requires neither icon nor label.
  - `set {id, icon?, label?, fields?} -> {id}`; `delete {id} -> {id}`; `get {id}` answers the row.
  - `search {text?, fields? to narrow} -> {items, more}`.
  - Fields: persona: `persona`, `model`, `temperature`. model: `offer`, `capabilities`, `task`, `useProbability`. job: `job`, `maxTokens`, `temperature`.
  - `model.fill {provider?} -> {added, removed, failed}`.
  - `job.run {id, values, callback: {call, args, into}} -> {run}`; `values` and `callback.args` are open maps. Its description says that agent picks the model and that `into` takes the wrapped reply (goal/G49.51, box v15).
- The old verbs `persona`, `model`, `job` and the op types `tableOp`, `modelOp`, `jobOp` are gone.

## A model's use probability (goal/G49.51, box v15)

Andy, G49.51: *"model rows get a new column for (useProbability) that i fill out for models."*; *"cognitive jobs lose the model field."*

- `useProbability` is a model's, of the type `spirit.type.number.probability`: a number from 0 to 1, 0 by default. `model.add`,
  `model.set` and `model.search` declare it as a key the call may leave out; `model.get` answers it, and a search shows it.
- A model a fill adds has 0; one added without it has 0; a number below 0, above 1 or none is refused, the row keeping its own.
- An agent model table made before the column gets it at start, its rows kept at 0 (as `task` did).
- No job verb names a model. A job row an older agent made may hold a model value in its table: `job.get` and `job.search` never answer
  it, and nothing is migrated.

Not covered here: which model a run asks, the wrapped reply and the slider, in `../job/test/`, `../element/` and `../../../element/probability/`.

## The temperature of a job and of a persona (goal/G49.51, box v18)

Andy, G49.51: *"temperature should be a job property AND a persona property."*

- `temperature` is a job's and a persona's, of the type `spirit.type.number.temperature`: a number from 0 to 2, or -1 for none, -1 for a new row.
  `job.add`, `job.set`, `job.search`, `persona.add`, `persona.set` and `persona.search` declare it as a key the call may leave out; `job.get` and
  `persona.get` answer it, and a search shows it.
- A temperature of 3, below 0 other than -1, or no number is refused naming the field, by add and by set, the row keeping its own; 0 and -1 are kept.
- A job table and a persona table made before the column get it at start, their rows kept at -1.
