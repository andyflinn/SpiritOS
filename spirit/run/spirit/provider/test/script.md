# spirit/provider — its tests

The provider table branch, `spirit.provider` (goal/G49.47): outside services are reached through providers. Judged on the provided node at its one door. The names are the item's box's.

## Requirements

- `add {icon, label, url, plugin?, secrets?}` answers `{id}`; icon, label and url are required. The row stands in node.db,
  in a table named `provider`. Two rows may have the same url.
- `unusable` is the node's: an `add` or `set` naming it is refused.
- No cost is kept: a row holds no `spent` and no `spentSince`.
- Secrets go in as names and values and never come out of `get` or `search`; `get` answers the names set, `secretsSet`.
- `set {id, ...}` answers `{id}` and changes what it names; secrets not named are kept.
- `search {text}` answers `{items, more}`, every row ranked by the words; a row whose label holds the text comes first.
- `delete {id}` answers `{id}`.
- Rows and secrets are kept in the node store: a fresh open of it in the suite process finds them; the testicle-provided node is never restarted (Andy, 2026-12-23, Q51 and Q52: "yes").

- `add` and `set` take `refuseMultipleRequests`, yes or no, no by default; `get` and `search` answer it; a `set` not
  naming it keeps it (goal/G49.49, box point 13).

## What its test must try to break

- A secret in any answer; a save that wipes a key it did not name; a caller writing what the node writes.
