# model/

`spirit/run/spirit/app/agent/model/` is the model table (goal/G41.4): one model of one pairing of the chat api. Its test is
`./script.js`. What every table shares is specified in `../../test/`, as is filling it from the providers.

## Requirements

- `script.js` makes the `model` table on `ctx.db` with the shared rowTable. Its columns are the key set, the icon and
  label, then `offer`, `capabilities`, `task` and `useProbability`, and nothing else (goal/G49.48, box v7: *"offer (in place of providerId)"*).
- **`useProbability`** (goal/G49.51, box v15, points 1, 4 and 6): a number from 0 to 1, the type `spirit.type.number.probability`, 0 when none is given, kept by `add` and `set`, 0 and 1 included; a number below 0, above 1 or none is refused, the row keeping its own; `get` and a search answer it, and a search narrows to the rows holding the one it names.
- **Rated first** (goal/G49.54, Andy: *"the mark needs to be indexed, so the server side can deliver them first in a search (and the default search)"*): a search, with words or none, ranks the models rated above 0 first, the better rated first, so over more models than one answer holds the rated ones are never cut off.
- The label is the model name as the provider lists it (goal/G41.21; Andy: *"the label hold the model name as provided by
  the provider, and is output only in the models UI."*). No description.
- `capabilities` is a list of words; anything else is refused.
- A model naming a `providerId` is refused.
- It answers `{ verbs, has, ... }`, the verbs `add`, `set`, `delete`, `get`, `search` and `fill`, each its own (goal/G49.50).
- The verb `fill` takes `provider`, or nothing, and no argument besides.
- Every row shown, by get or the stream, carries `offerIcon`, its pairing's icon, empty for a model with no pairing; it is
  shown, not kept. A search answers the id, the label, `offerIcon`, `task` and `useProbability`, nothing else (goal/G41.18).
- Its list element builds on the shared table for `model`, with the detail pane and no Add (Andy, on G41.18: *"get RID of
  [Add a Model] button"*); its refresh and destroy are the shared element's. A row it opens is the model row, its fields
  `label`, `offer`, `capabilities`, all shown, never picked (goal/G41.21), and `useProbability`, edited, not shown (goal/G49.51).
- Its page files require no data script; they require `spirit/app/agent/script.js`; a row of the agent stream lands at
  `spirit.app.agent/model/<id>`, a changed row is merged, one removed is gone, and another table's rows, another
  module's, and a row with no id write nothing.

## What its test must try to break

- A providerId column back, or an offerIcon kept in the table.
- Capabilities that come back as text instead of a list.
- A search answering more than the list shows.
- An Add button; the model's pairing drawn as a picker or an input.
