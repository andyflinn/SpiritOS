# job/

`spirit/run/spirit/app/agent/job/` is the job table (goal/G41.4). Its test is `./server.js`. What every table shares
is specified in `../../test/`.

Andy, box v22: *"a job table. keyed by ID same as the shadow-roll (with Label and Description, boolean loop-flag (not
for the model, for the agent-app), and a codeMirror-field for the job-description that may come with a prompt)"*.

## Requirements

- It has `server.js`, `list.js` and `row.js`.
- `server.js(ctx)` makes the `job` table on `ctx.db` with the shared rowTable. Its columns are the key set, the icon and
  label, then `loop`, `job`, `persona` and `model` (below), and nothing else.
- `loop` is a bool, kept as an INTEGER. `job` is its text, kept as typed. A set of one keeps the other.
- No grant table: deleting a job asks nothing of any other table (goal/G41.21, below).
- **A search answers the id, the icon and the label of a row, nothing else** (goal/G41.18; Andy: *"only the ID and
  the fields shown in a table, that's all it needs."*): what its list shows. The editor reads the rest by get.
- `list.js` registers `spirit.required.spirit.app.agent.element.table.job.list.create(container, detail)`, handed no api: its list asks `agent.<table>` through the spirit object itself (goal/G43.24):
  - It requires the shared element and its own `row.js`.
  - It builds on `agentTable` for the job table, with the shared Add.
  - A row it opens is a `jobRow`.
- `row.js` registers `spirit.required.spirit.app.agent.element.table.job.row.create(container, id, added, detail)`, handed no api:
  - It builds on `agentRow` with the job table's look.
  - Its fields are the label, the loop flag as a checkbox, the job in a CodeMirror editor, then the persona and the
    model (below).

- **row.js requires the agent branch's api.js, whose data.js takes the job table's rows from the stream** (goal/G41.16;
  Andy: *"get rid of thos FUCKING data.js scripts"*; goal/G41.28): its page files require no data script; they require
  the agent branch's interface, `spirit.requireScript('spirit/app/agent/script.js')`, which brings its data.js (goal/G47.1:
  *"every api.js requires it's companion data.js"*), and `spirit.required.spirit.data.agent.data.branch('job')` is the home node's `<node>/agent/job`; a row
  of the agent stream (`{ agent: { table: 'job', row } }`, module `spirit.app.agent`) lands at `<node>/agent/job/<id>`,
  read through `spirit.required.spirit.data.agent.data.row`, and the branch's watcher hears it; a changed row is merged; one
  removed, by its id, is gone; another table's rows, another module's, and a row with no id write nothing.

## Requirements (goal/G41.21, box v17)

- **A job has a persona and a model** (goal/G41.21; goal/G49.48, box v7: *"a job is configured with a model where it had
  a provider"*), each the id of a row of its table; a job keeps them, its text as it was. No bundle (goal/G49.39, box
  v12).
- **A job deleted asks no grant table**: the delete hook that dropped a job's grants goes with agent.grant (*"With it go
  ... the job's delete hook"*).
- **Its detail panel**: after the label, the loop flag and the job, the persona and the model each by a pick field of
  its table.

### No invalid job row (goal/G41.21, box v23)

Andy: *"NO FUKCING INVALID ROWS GET ONTO A TABLE!!!!!!!!!!!!!"*, *"for a new row, a valid label (NOT empty) IS THE MINIMUM required"*, *"# mandatory fields (server AND ui)"*. The job table's mandatory fields are its icon and label: an add without one, or with a label of blanks, is refused and makes
no row, naming the field; a change that would empty one is refused, the row kept. The row element hands the shared
editor the same fields (`required`), so the UI checks them too.

### No description (goal/G41.21)

Andy: *"ALL, drop the description for ALL tables. it does NOTHING AND IS USELESS."*, *"ALL, from all agent-tables I mean..."*. The job table has no description column, and its detail no Description field.

## What its test must try to break

- A loop flag that comes back as a number.
- A job without its persona or model, or a provider or bundle back on it; a delete that still asks a grant table.
- A job row added without its icon and label.
- A description column or field on the job.
