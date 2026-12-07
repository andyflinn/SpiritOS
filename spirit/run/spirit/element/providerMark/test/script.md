# providerMark, tests

Spec of `../script.js` (goal/G49.54; Andy: *"the search.provider:pane should also show the mark"*).

- `load()` answers a `mark(row)`: the green circle for a provider with a model rated above 0 in any of its offers, `''` for one without, for a row given by id or key, and for no row.
- It asks the model search of each offer by the offer argument (a model search row holds no offer).
- An offer whose models could not be read marks nothing; the others still do.

Not here: that the Providers app hands it to the provider pane, tested in the Providers app's folder.
