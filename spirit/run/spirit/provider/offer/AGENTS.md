# spirit.provider.offer: the pairings of an api with a provider

The `spirit.provider.offer` branch holds the node's pairings (goal/G49.47): each a row of node.db's offer table, one api (its folder under spirit/api/) with one provider row of `spirit.provider`, the settings of that pairing, and a default mark. Each api has one default row, its first; the same api and provider may stand in several rows.

- `search {text?, api?, provider?}`: the rows narrowed by each filter given, `{items, more}`.
- `get {id}`: one row.
- `add {api, provider, icon, label, default?, settings?}`: a new row, `{id}`. An api's first row is its default.
- `set {id, ...}`: changes the fields it names; default true moves the default here.
- `delete {id}`: an api's default row is refused while it has other rows.

A call to an api (spirit.api.openaiChat, say) names a pairing, or none for the api's default, and goes by the provider on that row, through the node's proxy. An api with no default pairing is inactive and not listed.

Every verb has its `<verb>.json` beside script.js. The owner's alone in this item: nothing here is for a relay.
