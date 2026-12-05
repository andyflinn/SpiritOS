# spirit/element/search/provider/row/script.js — its own test

One provider as a row element.

- `create(row)` paints icon, label and url, and no mark while it is usable.
- It repaints as the node changes the row.

## What its test must try to break

A row that keeps its old words; an unusable mark on a usable provider.
