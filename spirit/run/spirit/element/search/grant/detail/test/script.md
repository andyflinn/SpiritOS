# spirit/element/search/grant/detail/script.js, one grant, its detail

goal/G43.32, the box: *"every branch's search is search/<branch>.js, the selector, and its folder holds list.js,
row.js and detail.js"*. Of whichever grants table its caller hands it, as the grant list and row take it
(goal/G41.16): it names no table. One rowForm: whose grant it is, its path (marked deprecated when no server serves it
today), and its Revoke, an armingButton (Andy, on G41.13: *"a armingButton [Revoke], which must revoke/delete that grant in
the database"*).

Its test is `./script.js`: a real Chrome on a scratch node's face page, the detail mounted by itself on a grant of a
table of the test's own, so nothing of a node is revoked.

## Requirements

- `create(host, { row, grants, serves })` answers `{ destroy() }`, placed at
  `spirit.required.spirit.element.search.grant.detail`.
- It says whose grant it is (the row's field the table names as its label) and its path; no path is
  marked deprecated, not even one no server serves (goal/G47.4), and detail.js names no deprecated and takes no `serves`.
- Revoke is an armingButton: the first press arms it, the second asks the table's `revoke(id, path)` and says what came of
  it below the bubble. Its second press answers the revoke, so Revoke is busy until it is answered (goal/G47.1, Q25; Andy: *"sure."*).
- Who paints, listens (Andy, G41.32): it follows its own row through its table's `watch`, keyed `<id>\n<path>`; a new
  label repaints it, another grant's does not, and its grant gone, revoked anywhere, it says so. `destroy()` lets the watch go.
- It fills its host and scrolls its own body, so the panel's title bar above it stays (Q21: the panel itself never scrolls);
  judged by the browser rule module `spirit/testicle/test/browser/searchPageRules/script.js`.
- With no row or no table it says it is not configured, and throws nothing; that note keeps its words inside.
- `destroy()` leaves its host empty.

## What its test must try to break

- A detail that leaves out whose grant it is, or its path.
- A deprecated mark on any path.
- A Revoke that revokes on the first press, or revokes another grant.
- A detail that misses its row's change, takes another grant's, or keeps its watch after destroy.
- A throw when unconfigured, or a destroy that leaves something behind.
