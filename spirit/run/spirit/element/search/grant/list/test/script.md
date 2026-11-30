# spirit/element/search/grant/list/script.js

`spirit/run/spirit/element/search/grant/list/script.js` is the grant list, drawn by its selector `../grant.js` since goal/G43.32, (goal/G41.14), of whichever grants table its caller
hands it (goal/G41.16). The grants panel draws it. Its test is `./grant.js`.

## Requirements

- It loads what it uses itself (rule/26): `spirit/element/search/script.js` and `spirit/element/search/grant/row/script.js`; no
  data script.
- It names no table and no branch of its own. `spirit.required.search.grant.create(host, { grants, filters, selectors, serves })`: `grants` the
  caller's grants table, as the row element takes it, with `search(text)` beside it, answering `{ items, more }`. Made
  with no grants table, it throws nothing and draws only a note that it is not configured.
- It draws one probabilitySearch pane into `host`, and fills it as soon as it is drawn; given `face: 'dropdown'`, a closed
  field opening to the same list instead, `placeholder` and `pick` its own (box v123: every search has both).
- It is a view of the table its grants table names (`grants.branch`, the branch's path then its table, `spirit.app.agent/grant`; no
  node level, goal/G49.39), which that branch's client keeps: a grant landing there before any row is drawn is in the list.
- Its search is the table's `search(text)`, the text trimmed, answered as a reply, handed to the probabilitySearch as
  its own data source (`options.search`), never as an api (goal/G43.24).
- Its columns are `name` (whose grant), `path` and `revoke`, Revoke the rightmost. Each row is a grant row element (`spirit/element/search/grant/row/script.js`), handed
  the same table and `serves`.
- It hands its search no `matched()`: the whole row is matched (goal/G41.28; Andy, box v15: *"All client side searches will be fixed, too, and search the whole row, as cached in spirit.required.spirit.data."*).
- `filters` are its own: the page hands them. So are `selectors`, handed to the search as they are, for its 🪣 row
  (goal/G41.26).
- `refresh()` and `destroy()` reach the search element; `.list` is it.

## What its test must try to break

- A table or branch named in the list itself, or a list made with no table.
- A search asked anywhere but the table's.
- A row handed another table, or a `matched()` handed to its search.
- Revoke anywhere but the rightmost column.
- An empty list that never hears its first grant.

## No deprecated (goal/G47.4)

Andy: *"get rid of that deprecated filter and the field in the database if it's there as well, what the hell is it
even for?"* list.js, its comments left out, names no deprecated and takes no `serves`. A row is handed nothing that judges whether a server serves its path.

## The revoke column stays at the right edge (goal/G47.4)

Andy: *"can you make the revoke-button column stick to the right edge so the button doesn't jump out my way when i try
to revoke haiku's grants?"* The revoke column is the rightmost, of a fixed width (px, em, rem or ch), aligned right.
