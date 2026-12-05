# spirit/provider/offer — its tests

The pairing table branch, `spirit.provider.offer` (goal/G49.47): one row pairs an api with a provider row. Judged on a
scratch node at its one door. The names are the item's box's.

## Requirements

- `add {api, provider, icon, label, default?, settings}` answers `{id}`; the provider row must be there, and the settings
  are checked by the types the api folder declares (openaiChat: model, priceIn, priceOut).
- The same api and provider may stand in several rows, each with its own id.
- An api has one default row: setting default on one takes it from the other.
- `spent` and `spentSince` are the node's: an `add` or `set` naming one is refused. A new row has spent 0.
- `search {text, api?, provider?}` answers `{items, more}`.
- `delete {id}` answers `{id}`. Deleting a provider row that pairing rows name is refused.

## What its test must try to break

- Two default rows for one api; a pairing left naming a provider that is gone; a setting of the wrong type taken.
