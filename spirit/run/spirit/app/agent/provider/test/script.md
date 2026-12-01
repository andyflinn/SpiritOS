# provider/

`spirit/run/spirit/app/agent/table/provider/` is the provider table (goal/G41.4): a model provider, its url and its API
key. Its test is `./server.js`. What every table shares is specified in `../../test/`.

Andy, box v22: *"a provider table. keyed by ID same as the shadow-roll (with Label and Description, URL, and API_KEY
which will never reach the browser or any place outside of the agent process except the model providers API)"*.

## Requirements

- It has `server.js`, `elementTable.js` and `elementRow.js`.
- `server.js(ctx)` makes the `provider` table on `ctx.db` with the shared rowTable. Its columns are the key set, the
  icon and label, then `url`, `apiKey`, `unusable` (goal/G41.18) and `model` (goal/G41.21), and nothing else.
- `apiKey` is secret:
  - it is kept on the row;
  - no get, search or published row carries it, only `apiKeySet`.
- A `url` that is not one is refused.
- **One provider row per url** (goal/G41.18; Andy, box v17: *"a new provider row will not be added if the URL is the
  same as an existing URL in the provider table, nor will a change be allowed if the change would result in duplicate
  URL's, trailing slashes don't count as different."*):
  - an add with a url already in the table, or the same url with a trailing slash, is refused `bad-request` and adds
    nothing;
  - a set to another row's url is refused, the url kept;
  - a row may keep its own url, with or without the slash, and change its other fields;
  - rows with no url are no duplicates of each other.
- **ask** (goal/G41.18; Andy, box v17: *"the provider table gets a new verb: \"ask\", which does the model-list fetching
  and model-table updating"*). It is an op of the provider verb, `provider { op: 'ask', id }`, beside add, set, delete,
  get and search:
  - A row that is not there is refused `no-such-row`.
  - **The plugin is the row's label**, matched in any case (*"<providerName> must match the label of a provider row"*,
    *"case-insensitive"*): `spirit/app/agent/provider/<name>/<name>.js`, its `models({ url, apiKey })`. A row labelled
    Anthropic or ANTHROPIC asks through the Anthropic plugin, with its key.
  - **A row no plugin matches asks through the OpenAI plugin** (Unsloth, the box's test case), `GET <url>/models`.
  - It answers `{ models: [{ modelName, label }], updated }`, the provider's list as the plugin gave it.
  - **When the list has models, the model table is updated, for that provider alone** (*"Updated means, unavailable
    models from that provider will be removed, also"*):
    - a model not yet in the table is added, with the provider's id, labelled with its model name as the provider gives
      it (goal/G41.21, below);
    - a model the provider no longer lists is removed;
    - a model it still lists keeps its row;
    - another provider's models are not touched;
    - every row added or removed is published, so the lists follow.
    - The answer says `updated: true`.
  - **An empty list changes nothing** (*"only if a provider answers with a list of more than 0 models"*): it answers
    `{ models: [], updated: false }`.
  - **A provider that fails is refused, and its row is flagged unusable** (*"if it fails, the provider row will be
    flagged as unusable"*): the `unusable` column, a bool, kept on the row and shown by get and the stream. A failed ask
    removes no model. An ask answered again clears the flag. The box names the OpenAI plugin failing, and that is the
    failure the test makes.
  - No answer of ask, and no row it publishes, carries the API key.
- **A search answers the id, the icon and the label of a row, nothing else** (goal/G41.18; Andy: *"only the ID and
  the fields shown in a table, that's all it needs."*): what its list shows. The editor reads the rest by get.
- `elementTable.js` registers `spirit.required.spirit.app.agent.element.table.provider.elementTable.create(container, detail)`, handed no api: its list asks `agent.<table>` through the spirit object itself (goal/G43.24):
  - It requires the shared element and its own `elementRow.js`.
  - It builds on `agentTable` for the provider table, in its box, with the detail pane, and the shared
    Add.
  - Its refresh and destroy are the shared element's.
  - A row it opens is a `providerRow`.
- `elementRow.js` registers `spirit.required.spirit.app.agent.element.table.provider.elementRow.create(container, id, added, detail)`, handed no api:
  - It builds on `agentRow` with the row's id, added, and the provider table's look.
  - Its fields are the label (name), the url, the API key as a secret, and the Model pick (goal/G41.21, below).

- **elementRow.js requires the agent branch's api.js, whose data.js takes the provider table's rows from the stream**
  (goal/G41.16; Andy: *"get rid of thos FUCKING data.js scripts"*; goal/G41.28; goal/G47.1: only an api.js requires its
  companion data.js): its page files require no data script; the row element requires
  `spirit.requireScript('spirit/app/agent/script.js')`, which brings `spirit/app/agent/client/script.js`, and `spirit.required.spirit.data.agent.data.branch('provider')` is the home node's `<node>/agent/provider`; a row
  of the agent stream (`{ agent: { table: 'provider', row } }`, module `spirit.app.agent`) lands at `<node>/agent/provider/<id>`,
  read through `spirit.required.spirit.data.agent.data.row`, and the branch's watcher hears it; a changed row is merged; one
  removed, by its id, is gone; another table's rows, another module's, and a row with no id write nothing.

## Requirements (goal/G41.21, box v17)

- **The provider table gains a field, model**: the id of one row of the model table, the provider's current model.
  Ten columns since the description went, nothing else.
- **Its detail panel gets a Model field at the bottom**: a pick field of the model table, `of: 'providerId'`, so it
  offers only the models whose provider is this provider (../../test/tableElement.md).

### The Model picker in a real browser (goal/G41.21)

Andy: *"the model picker for anthropic simply shows: "Nothing matches.", no if the search field is empty or not"*,
*"make sure that the picker is filled, from the beginning, with the result of the default search (empty search input)"*,
and *"tests are not there to confirm what the fucking code does, they're there to assert what the user/designer
wants"*. What he sees, asserted where he sees it: the real provider and model servers on a scratch agent.db, two
providers, two models of one and one of the other; `./provider-picker.html`, opened at
`/DEBUG/spirit/app/agent/provider/test/provider-picker.html` on a scratch node with its DEBUG on
(`spirit/testicle/headLessChrome/script.js`), draws that provider's detail with the real row element, the real shared table element and
the real dropdown, the agent server a stand-in answering what the real tables answered for each call. The page starts as
the Agent app's does (`spirit.startPage()`: the data set, its home node from `node.card`), and 
the branch's `api.js`, required by the row element, loads its real `data.js` (goal/G41.28, goal/G47.1).

- The provider's detail shows its Model field, the provider having models.
- Pressed, it opens its dropdown.
- With the search empty, from the start, it lists that provider's two models and nothing else.
- Each row says its model.

### No invalid provider row (goal/G41.21, box v23)

Andy: *"NO FUKCING INVALID ROWS GET ONTO A TABLE!!!!!!!!!!!!!"*, *"for a new row, a valid label (NOT empty) IS THE MINIMUM required"*, *"# mandatory fields (server AND ui)"*. The provider table's mandatory fields are its icon, label and a valid url: an add without one, or with a label of blanks, is refused and makes
no row, naming the field; a change that would empty one is refused, the row kept. The row element hands the shared
editor the same fields (`required`), so the UI checks them too.

### No description (goal/G41.21)

Andy: *"ALL, drop the description for ALL tables. it does NOTHING AND IS USELESS."*, *"ALL, from all agent-tables I mean..."*. The provider table has no description column, and its detail no Description field.

### A model's label is its model name; the Model field shows the current model (goal/G41.21)

The provider's ask adds each model with its label the model name exactly as the provider gives it, never its display name; a model still listed keeps its row. Andy: *"provider details: when the panel opens, pickers must reflect the value or the row field (model)"*: in the real browser, the provider's current model set, the closed Model field names it as the panel opens.

- **A key never follows a changed url; a peer holds no way to change or ask a provider** (goal/G41.30, the review, RH4: *"make
  provider add, set, delete and ask owner-only, and clear apiKey whenever url changes without a new key"*; Andy: *"yes."*). A
  set of a new url with no new key clears the key, and an ask then sends that url no old key. A set of another field, or of the
  same url, keeps it; a set of a url and a new key keeps the new key.

## What its test must try to break

- The API key in any answer or published row, ask's included.
- The API key shown as a plain text field in the editor.
- Two rows with one url, a trailing slash aside.
- ask through the wrong plugin, or with a label matched only in its own case.
- ask removing another provider's models, or a model it still lists.
- An empty or failed list that changes the model table; a failure that leaves the row unflagged.
- No model column; a Model field that is not last, not a pick of the model table, or not narrowed to the provider.
- A Model picker listing none of its provider's models with the search empty, listing another provider's models, or rows without the model's name.
- A provider row added without its icon, label and a valid url.
- A description column or field on the provider.
- A model labelled by the provider's display name; a Model field that says Pick a model while the provider has one.
