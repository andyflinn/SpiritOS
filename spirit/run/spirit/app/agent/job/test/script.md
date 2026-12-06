# job/

`spirit/run/spirit/app/agent/job/` is the job table (goal/G41.4). Its test is `./server.js`. What every table shares
is specified in `../../test/`.

Andy, box v22: *"a job table. keyed by ID same as the shadow-roll (with Label and Description, boolean loop-flag (not
for the model, for the agent-app), and a codeMirror-field for the job-description that may come with a prompt)"*.

## Requirements

- It has `server.js`, `list.js` and `row.js`.
- It answers `{ verbs, has, ... }`, the verbs `add`, `set`, `delete`, `get`, `search` and `run`, each its own (goal/G49.50).
- `server.js(ctx)` makes the `job` table on `ctx.db` with the shared rowTable. Its columns are the key set, the icon and
  label, then `job`, `maxTokens` and `temperature`, and nothing else (goal/G49.49: *"it loses loop and persona (Andy)"*; goal/G49.51, box v15, point 2: *"A cognitive job loses its model field."*).
- `job` is its text, the prompt header, kept as typed. An add naming `loop` or `persona` is refused.
- No grant table: deleting a job asks nothing of any other table (goal/G41.21, below).
- **A search answers the id, the icon and the label of a row, nothing else** (goal/G41.18; Andy: *"only the ID and
  the fields shown in a table, that's all it needs."*): what its list shows. The editor reads the rest by get.
- `list.js` registers `spirit.required.spirit.app.agent.element.table.job.list.create(container, detail)`, handed no api: its list asks `agent.<table>` through the spirit object itself (goal/G43.24):
  - It requires the shared element and its own `row.js`.
  - It builds on `agentTable` for the job table, with the shared Add.
  - A row it opens is a `jobRow`.
- `row.js` registers `spirit.required.spirit.app.agent.element.table.job.row.create(container, id, added, detail)`, handed no api:
  - It builds on `agentRow` with the job table's look.
  - Its fields are the label, the job in a CodeMirror editor, then Max tokens (below), and no model.

- **row.js requires the agent branch's api.js, whose data.js takes the job table's rows from the stream** (goal/G41.16;
  Andy: *"get rid of thos FUCKING data.js scripts"*; goal/G41.28): its page files require no data script; they require
  the agent branch's interface, `spirit.requireScript('spirit/app/agent/script.js')`, which brings its data.js (goal/G47.1:
  *"every api.js requires it's companion data.js"*), and `spirit.required.spirit.data.agent.data.branch('job')` is the home node's `<node>/agent/job`; a row
  of the agent stream (`{ agent: { table: 'job', row } }`, module `spirit.app.agent`) lands at `<node>/agent/job/<id>`,
  read through `spirit.required.spirit.data.agent.data.row`, and the branch's watcher hears it; a changed row is merged; one
  removed, by its id, is gone; another table's rows, another module's, and a row with no id write nothing.

## Requirements (goal/G41.21, box v17)

- **A job has no model** (goal/G49.51, box v15, point 2): an add or a set naming one is refused, and `get` and `search` never answer
  one. A job row an older agent made may still hold a model value in its table: it is never read, and nothing is migrated. No bundle
  (goal/G49.39, box v12), no persona and no loop (goal/G49.49).
- **A job deleted asks no grant table**: the delete hook that dropped a job's grants goes with agent.grant (*"With it go
  ... the job's delete hook"*).
- **Its detail panel**: after the label and the job, Max tokens.

### No invalid job row (goal/G41.21, box v23)

Andy: *"NO FUKCING INVALID ROWS GET ONTO A TABLE!!!!!!!!!!!!!"*, *"for a new row, a valid label (NOT empty) IS THE MINIMUM required"*, *"# mandatory fields (server AND ui)"*. The job table's mandatory fields are its icon and label: an add without one, or with a label of blanks, is refused and makes
no row, naming the field; a change that would empty one is refused, the row kept. The row element hands the shared
editor the same fields (`required`), so the UI checks them too.

### No description (goal/G41.21)

Andy: *"ALL, drop the description for ALL tables. it does NOTHING AND IS USELESS."*, *"ALL, from all agent-tables I mean..."*. The job table has no description column, and its detail no Description field.

## What its test must try to break

- A loop flag or a persona back on a job.
- A model, a provider or a bundle back on a job; a delete that still asks a grant table; an old row's model value answered.
- A job row added without its icon and label.
- A description column or field on the job.

## A run (goal/G49.49, box v7; goal/G49.51, box v15)

Andy: *"i prefer the PUT-approach, it then must configure the return-call as well...."*. The verb is `spirit.app.agent.job.run`
(goal/G49.50): `{id, values, callback: {call, args, into}}`, `values` and `callback` objects. Asked of a scratch node with
the agent and the desk on, five stand-in pairings (one refusing a second request at once, one dead) and a callback of this
test's own, `spirit.sink.keep`, planted in the lab tree to keep what it is handed. The desk's callback is
`spirit.app.desk.chat.reply`, the item's id in `args`, the wrapped reply into `answer`.

- **Which model** (points 3 to 7 of box v15): a job names none; agent picks by `useProbability`, the highest above 0 first, the
  lower label first among equals. A model Fill adds starts at 0. A model at 0 is never asked; with every model at 0 the line says
  "Not answered: no model is rated above 0". A model that cannot answer (unreachable, not loaded) is followed by the next one; when
  every rated model failed the line says "Not answered: no rated model answered", then each one's why (the loaded model named). A
  busy model ends the run with "Not answered: busy", at once, and no other model is asked.
- **The wrapped reply** (point 10): the callback's `into` argument takes `{head, reply}`. The head holds `job`, `model` and
  `provider`; `mode`, one of "answered", "cut short" (a finish reason of length) and "not answered"; `why` only when not answered;
  `startTime`, ISO 8601; `executionTime`, whole milliseconds; `tokensIn` and `tokensOut`, integers the provider reported, left out
  together when it reported none. `reply` is the answer text, what came when it was cut short.
- A run answers `{run}` at once, while its model takes longer than the 12 seconds the node gives an app.
- The model is asked one message: the header with its `&variables` filled, a value as it is, not searched again; no
  history, no tools.
- When the model is done the callback is made, and the desk writes `from: job/model/provider` (the job's label, the model's, the
  provider row's), a blank line, the answer.
- A variable of the header with no value refuses the run, naming it; the model is not asked.
- A failed model call makes the callback too, saying why; a model the provider says is not loaded is not switched to and no
  completion is asked.
- A job row an older agent made, holding a model value, still runs, by the rated model and not the one it names.
- Characters a chat line refuses are taken out of the answer, line breaks and tabs kept.
- A callback nothing answers is tried again and lands when the app is back, the model asked once.

Not in it (box v15): a time limit on a slow or silent model, a queue, context sizes, a model picked by hand.

Not asked of it (Andy): an owner check on a run (*"OWNER CHECK, THAT JUST PLAIN STUPID, YOU'RE KILLING ANY CHANCE THAT THIS CAN WORK VIA REMOTE"*), nor the cut of a too-long answer (*"don't worry about that either, it's not part of the fundamentals"*).

A refused callback, here an answer too long for a chat line, is followed by one `from:` line saying "Not delivered" and
why (point 12; box v15, point 10: *"\"Not delivered\" is the same"*, a not-answered reply).

Not covered: that a timed-out callback is neither repeated nor followed.

### What its test must try to break

A run that waits for its model; a variable left unfilled or filled twice; a history or tools sent; a failure that leaves
no line; a switch of the loaded model; a line a chat refuses; a lost callback; a model at 0 asked; the lower rated one asked
first; a busy model skipped for another; a head with a field missing or of another type; a text where the wrapper goes.

## A token limit (goal/G49.49, box v10, point 11)

Andy: *"box it. try it."*. A job added with no limit answers `maxTokens` 0; a limit is kept and a set of 0 takes it away;
below 0 or no whole number is refused. A run sends it to the model as `max_tokens` and sends none when there is none; an
answer the model stopped at it (`finish_reason` `length`) has the head's `mode` "cut short" and its reply is what came (box v15, test 7b).
The editor has a field "Max tokens".

Not asked of it: that the field shows empty for 0, judged by eye on the editor.

## The temperature of a job (goal/G49.51, box v18, point 11 and test 10)

A job with temperature 0.3, run, asks the model with `temperature` 0.3; one with 0 asks with 0, a value; a job with none, or -1, asks with no temperature in the request, so the model's own default holds.
