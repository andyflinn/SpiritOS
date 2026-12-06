# spirit/app/agent/engine/script.js

The agent server (goal/G41.1): the server process behind the agent face app. It keeps all of the app's state, in
`agent.db`, an SQLite database, and streams that state to its clients: the rows of its three tables.

No agents talk to each other through it: each agent sees itself as the only agent and user of the node (goal/G3.1,
2026-10-02, and G41.1's Q1).

## Its files

- `spirit/app/agent/engine/script.js`, the server. The node starts `agent.js` (`./agent.md`), which loads it.
- `spirit/app/agent/manifest.json`, its manifest, in the new shape: `node.mount` true, no `kind`, no `operated`.
- `spirit/app/agent/script.js`, its interface, and one `<verb>.json` per verb beside it: one verb for each action of model, persona and job (goal/G49.50), and the publisher's subscribe and unsubscribe; no `debug`
  (goal/G43.15, below).

## Its state

- In the folder the node hands it as `--state`, which is `spirit/state/app/agent/data/` on a node: never in git.
- `agent.db` is created there at start, an SQLite database.
- No `config.json` is written there (goal/G43.15).

## Requirements

- It starts on the node's pipe (`--pipe`) and its `--state` folder, and answers there.
- Its DEBUG is appServer's own `DEBUG`, as every server's, kept by the node across restarts (goal/G43.15, below).
- It streams its state: it serves with a publisher (branch `agent`, its bootstrap an empty list), whose `subscribe` and
  `unsubscribe` its `api.js` declares (goal/G43.32; Andy: *"for now, it needs to declare them in api.js"*), and each table
  publishes a row as it changes, `{ agent: { table, row } }` or `{ agent: { table, id, removed } }`. There is no read
  verb: the page reads the rows from the stream.

## Requirements (goal/G41.21, goal/G49.48)

- **agent.db holds three tables, model, persona and job**: agent.grant is gone (goal/G41.21), and so is the agent's own
  provider table (goal/G49.48, box v7). The interface declares a verb for each action of each (goal/G49.50), and no old table folder is left.
- A model keeps `offer`, `capabilities` and `useProbability` (a number from 0 to 1, 0 when none is given; goal/G49.51, box v15); a persona `persona`, `model` and `temperature`; a job `job`, `maxTokens` and `temperature` (a number from 0 to 2, or -1 for none, which a new row holds; goal/G49.51, box v18), and no model (box v15, point 2: *"A cognitive job loses its model field. A persona keeps its model."*).
  `persona.add` takes a model, `job.add` none; setting a model on a job is refused.

### No description, no model name (goal/G41.21)

Andy: *"ALL, drop the description for ALL tables. it does NOTHING AND IS USELESS."*, *"ALL, from all agent-tables I mean..."*. No agent table has a description column. Andy: *"i decided that model, does NOT need a name field, which i also NEVER FUCKING ASKED FOR, and the label hold the model name as provided by the provider, and is output only in the models UI."*: the model table has no model name column, its label holds it.

## What its test must try to break

- A `debug` verb or a `config.json` of its own (goal/G43.15).

## goal/G41.4 (box v22): the data set of agent.db

- Every table has `id` (an ed25519 public key, as the shadow-roll keys a row), `privateKey`, `sealPublicKey`,
  `sealPrivateKey`, `icon`, `label`, keyed by `id` alone, camelCase as the shadow-roll is (cw).
- **One verb per action** (goal/G49.50, box v2; Andy: *"ASSERT THAT THIS OP SHIT IS ILLEGAL. THEN WE GO ... FIX THEM
  ALL"*): `<table>.add` answers the new id, `.set`, `.delete`, `.get` and `.search` (items and more), `model.fill` and
  `job.run`; the old verbs `model`, `persona` and `job` are served no more, with no alias.
- **The key set at add-row** (Andy: *"including the rest of the key-set stored on that table row"*).
- **No private key leaves the process** (Andy: *"The private halves of that set stay in the agent process"*): no answer
  of add, set, get or search carries one.
- The table servers publish their rows.
- Not asserted yet: the stream's rows carry no private key (a test server's stream reaches no node).
- A grant or provider table or verb left; a description or model name column.

## No debug of its own (goal/G43.15)

- Its interface declares no `debug` verb, and `api/debug.json` is gone. A `debug {on}` is refused.
- appServer's `DEBUG` switches it, as for any server, and no `config.json` is written in its `--state` folder.
