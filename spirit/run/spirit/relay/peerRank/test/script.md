# spirit/relay/peerRank/script.js — its own test

The peer search's one ranker, on the probability modules: each relay ranks its members with the probability modules and
answers a capped list, and the node merges the relays' answers with the same modules. So one name scores the same
wherever it is ranked. Pure, in process.

- `rank(rows, q, slots)`: `''` or `*` is anyone, every row in the order given; with words, a row that does not match is
  left out and the best match comes first; the whole row as it is served is matched, not its label alone; equal
  matches keep the order they came in; the rows come back untouched; no rows or a null row is no failure.
- `SLOTS` is 32, the most one relay answers; `slots` caps the list, and `more` says a row was turned away.
- `ranker(q, slots)`: fed a page at a time, so that a long query does not stall the relay, it answers what `rank`
  answers fed once, and keeps the order across slices.

## What its test must try to break

A match on the label alone; a tie broken against the order given; a cap that says no more; a sliced ranker that differs
from the one fed once.
