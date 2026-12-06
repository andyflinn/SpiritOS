# persona/

`spirit/run/spirit/app/agent/persona/` is the persona table (goal/G41.4). Its test is `./script.js`. What every
table shares is specified in `../../test/`.

Andy, box v22: *"a persona table. keyed by ID same as the shadow-roll (with Label and Description, and a
codeMirror-field for the persona-description i give it with every prompt)"*.

## Requirements

- It has `server.js`, `list.js` and `row.js`.
- `server.js(ctx)` makes the `persona` table on `ctx.db` with the shared rowTable. Its columns are the key set, the
  icon and label, then `persona` and `model` (below), and nothing else.
- It answers `{ verbs, has, ... }`, the verbs `add`, `set`, `delete`, `get` and `search`, each its own (goal/G49.50).
- `persona` is its text, kept as typed, lines and all. A set of another field keeps it.
- A persona deleted takes no grants: grants are a job's.
- **A search answers the id, the icon and the label of a row, nothing else** (goal/G41.18; Andy: *"only the ID and
  the fields shown in a table, that's all it needs."*): what its list shows. The editor reads the rest by get.
- `list.js` registers `spirit.required.spirit.app.agent.element.table.persona.list.create(container, detail)`, handed no api: its list asks `agent.<table>` through the spirit object itself (goal/G43.24):
  - It requires the shared element and its own `row.js`.
  - It builds on `agentTable` for the persona table, with the shared Add.
  - A row it opens is a `personaRow`.
- `row.js` registers `spirit.required.spirit.app.agent.element.table.persona.row.create(container, id, added, detail)`, handed no api:
  - It builds on `agentRow` with the persona table's look.
  - Its fields are the label, the persona in a CodeMirror editor, then the model (below).

- **row.js requires the agent branch's interface, whose data.js takes the persona table's rows from the stream** (goal/G41.16;
  Andy: *"get rid of thos FUCKING data.js scripts"*; goal/G41.28): its page files require no data script; the row element
  requires `spirit/app/agent/script.js`, which alone requires `spirit/app/agent/client/script.js`, and `spirit.required.spirit.data.agent.data.branch('persona')` is the home node's `<node>/agent/persona`; a row
  of the agent stream (`{ agent: { table: 'persona', row } }`, module `spirit.app.agent`) lands at `<node>/agent/persona/<id>`,
  read through `spirit.required.spirit.data.agent.data.row`, and the branch's watcher hears it; a changed row is merged; one
  removed, by its id, is gone; another table's rows, another module's, and a row with no id write nothing.

## Requirements (goal/G41.21)

- No bundle (goal/G49.39, box v12): no column, and a set naming one leaves none on the persona.

### No invalid persona row (goal/G41.21, box v23)

Andy: *"NO FUKCING INVALID ROWS GET ONTO A TABLE!!!!!!!!!!!!!"*, *"for a new row, a valid label (NOT empty) IS THE MINIMUM required"*, *"# mandatory fields (server AND ui)"*. The persona table's mandatory fields are its icon and label: an add without one, or with a label of blanks, is refused and makes
no row, naming the field; a change that would empty one is refused, the row kept. The row element hands the shared
editor the same fields (`required`), so the UI checks them too.

### No description (goal/G41.21)

Andy: *"ALL, drop the description for ALL tables. it does NOTHING AND IS USELESS."*, *"ALL, from all agent-tables I mean..."*. The persona table has no description column, and its detail no Description field.

### Its model (goal/G49.48, box v7)

- *"A persona is configured with a model where it had a provider."* The table has a column `model`, the key of a model
  row, and no `provider`; a persona keeps it, its text as it was.
- Its detail sets it with a dropdown search of the model table (`{ field: 'model', kind: 'pick', pick: 'model' }`), the
  job's own field. It is not mandatory, as the job's is not.

## What its test must try to break

- A persona text that loses its lines, or is emptied by a set of its label.
- The persona edited in a one-line field.
- A bundle column or field back on the persona.
- A persona row added without its icon and label.
- A description column or field on the persona.
- A provider column back, or a persona without its model.

## Its temperature (goal/G49.51, box v18, point 11)

The persona table has a `temperature` column, and the columns are nine: the key set, icon, label, `persona`, `model` and `temperature`.
