# row.js

`spirit/run/spirit/element/table/row/script.js` is one row of the agent's tables, edited in the page (goal/G41.4), an
element of its own (goal/G41.28). Each table's `row.js` names its fields and builds on it. Its test is
`./row.js`.

row.js is a panel element to maintain and edit one row of the table.

## Requirements

- It registers `spirit.required.spirit.element.table.row`, and no other element: one file, one element (goal/G41.28). The title row,
  the field line, the table's searches and the one way to its server are the tables' shared element's
  (`./script.js`, `spirit.required.spirit.element.table.list`), which it loads itself as part of its tree (rule/26).
- **Unconfigured** (`agentRow.create(box, {})`, as the general test mounts every element by itself), it says it is not
  configured and throws nothing; its `destroy` empties the box (goal/G41.19), as the table does.
- **A row's editor**, `agentRow.create(container, { table, id, added, look, fields, required })`, handed no api
  (goal/G43.24): its pick lists and its Delete each reach what they need themselves:
  - Its row is the one at `<node>/agent/<table>/<id>` in spirit.required.spirit.data. It asks `<table>.get {id}` as it opens, whatever the
    branch holds, and puts the answer there: a search answers only what a list shows, so a row in the branch may be
    slim.
  - Its title row says Add while the row is new, and Change once saved or when opened from the list.
  - The icon is its first field, the detail panel's first input. It is
    chosen with the shell's icon selector, `spirit.required.spirit.element.search.icon.create(the icon field, …)`
    (`spirit/element/search/icon/script.js`, the shell's element shape, goal/G41.19), on the table's icon while the row has none.
  - Each field shows the row: a line its value, a bool its tick, a list its words split by commas.
  - **It follows its row by itself**: a row written to its path shows at once, and a row deleted there says `Deleted.`
  - **The page only proposes (rule/19):**
    - A field changed sends the whole row, `<table>.set {id, ...every field it shows}` (goal/G41.21, below).
    - The row changes only by the stream, never by what was typed.
    - A save taken says `Saved.` and Change. A refused one says `Not saved: <the server's reason>`.
    - Delete calls `<table>.delete {id}`.
  - `destroy` empties its box, and it hears its row no more.

## Requirements (goal/G41.21)

- **A field changed saves the whole row at once; there is no Save**: the editor draws no Save button; an edit of a field
  (its change event), a tick, or a pick sends `<table>.set {id, ...every field it shows}` by
  itself. A refused save says the server's reason. The editor still
  draws only what the stream brings (rule/19).
- **Delete is an are-you-sure button**: the editor loads `spirit/element/armingButton/script.js` itself and attaches its Delete button; a first press
  deletes nothing, the second calls `<table>.delete {id}` once.

### A pick saves, whatever else is unpicked (goal/G41.21)

A pick of a persona, a provider or a bundle saves, and is never refused for another field the user did not pick, such as
"Not saved: agent.job: provider must be a peer's public key". Against the real job, persona and
model tables on a scratch agent.db, a job with no persona yet: picking its persona saves it, taken by the job table, and
the editor never says Not saved; and (goal/G49.51: a job has no model) picking a model in a persona's row saves the persona
the same way. A field not picked and empty is no value to
send.

### Add mode (goal/G41.21)

No row is created by an Add button for a provider, a persona or a job. The detail panel has an Add mode, with an
"Add new <provider|persona|job>" button at the bottom; only when all fields, including the icon, are filled does that
button not answer with an error.

- In Add mode the editor asks no get, saves nothing when a field changes, has no Delete, and its bottom button says
  `Add new <name>`.
- Pressed with a mandatory field (`o.required`) empty, it makes nothing and says which; what was typed stays.
- With every mandatory field filled, it adds the whole row once (`<table>.add {...every field}`), and the editor is the
  new row's from then on, its title Change.

### An output field (goal/G41.21)

In the model table the provider field is output only, with no picker.
A field of kind `output` has no picker and no input, and a save of the row never sends it. With `shown(value)` it shows
the words that resolves to (goal/G49.48: the model's pairing).

## What its test must try to break

- agentTable registered by this file; the shared element not loaded by it; an unconfigured row that throws, or draws
  an editor instead of saying it is not configured.
- A save that draws what was typed before the stream says it.
- An editor that does not follow its row in the store, or keeps hearing it after destroy.
- A Delete that deletes on its first press.
- A field edit that waits for a Save, a Save button left, or a save sending part of the row.
- An Add that makes a row before it is valid; an Add mode that saves on a change, loses what was typed, or has a Delete.
- A pick refused for a field the user never touched.
- An output field drawn as a picker or an input, or sent with a save.

- **A code field left saves the row and says `Saved.`**, the persona's text and the job's alike, and again after the editor is drawn anew. Judged on a real node and a real page.
