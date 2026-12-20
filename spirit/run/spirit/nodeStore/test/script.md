# spirit/nodeStore/script.js — its own test

The node's machine state on disc: one sqlite file, `spirit/state/node.db` under a node home, holding the one table of
known IDs (`contact`), the post queue and its backoff, the replay index, the node log
(`traffic`), the API grants and the bundles with their entries. Owed since the rule *"every production script has its
own test"* (goal/G47.1, box v72). On a scratch folder under the OS temp dir, every row written and read back through
the module's own functions.

## Requirements

### The module

- `available()` is true where `node:sqlite` loads. `dbPath(root)` is `<root>/spirit/state/node.db`. `MAX_DB_BYTES` is
  16 MB (goal/G30.19, Andy: *"cap in to 16 MB"*).
- `open(root)` makes `spirit/state/` and the file, and answers one store per resolved home: a second `open` of the same
  home, however spelled, is the same store. `store.path` is the file.
- `close()` lets the home be opened again as a new store, with every row written before still there; closing twice
  does no harm.
- Durability (goal/G49.40; Andy: *"B it is."*, cw's option B: *"write-ahead mode with normal syncing"*, *"main file plus side
  file stay under the cap together"*): the file is in write-ahead mode with `auto_vacuum` incremental; a single write does not wait
  for the disk (200 single writes average under 1 ms); a queue row written by a process killed at once is there when the store is
  opened again; after the 22 MB flood, `node.db`, `node.db-wal` and `node.db-shm` together lie on the disc at or under 16 MB.
- `secure_delete` on: a row forgotten leaves the disc, not only the index; the disc is `node.db` and its `-wal` and `-shm` together,
  read before the forget (the text is there) and after it (it is gone).

### `contact`, the one table of known IDs (goal/G40.11, goal/G49.43)

- `put(key, what)` makes the row or updates it greedily: a label is taken only when given and its rank is no worse
  (`<=`) than the one held, with its rank and `labelAt`; `present` is three-valued (true, false, or nothing said, which
  leaves the held value and reads as `null` on a new row); `firstSeen` is written once, `lastSeen` every time; `relay`
  only ever goes from false to true. Answers the row as it now reads.
- `get(key)` is that row (flags as booleans, texts `''` when unset), `null` for an unknown key.
- `set(key, fields)` writes only the fields given: the six flags (booleans only), `myLabel`, `card`, `face`, `url`
  (strings only); makes a row with dates 0 and presence unknown when there is none; `firstSeen` only on a row that has
  none. An empty or blank key is refused with `null`.
- `flagged(flag)` is every row with that flag, newest `lastSeen` first; an unknown flag is `[]`. `listed()` is the kept
  and the owned, each once. `byUrl(url)` is the relay row holding that address, `null` for none or for `''`.
- `forget(key)` deletes the row and says whether there was one. `size()` counts rows. `clear()` empties the table and
  answers how many went.
- `onChange(fn)`: every write that changes a row hands the row as it now reads, `{publicKey, gone: true}` once
  forgotten; a write that changes nothing hands nothing; a listener that throws stops neither the write nor the next
  listener; the answered function stops it; a non-function is refused with a no-op.
- `sheddable()` counts the rows with neither keep nor mine. `sweepToBytes(cap)` sheds until `bytes()` fits: unflagged
  rows first, then ignored or blocked, oldest `lastSeen` first in each; keep and mine never. A cap of 0 or less, or one
  already met, sheds nothing. `bytes()` is the table's own pages, `fileBytes()` the whole file.

### `traffic`, the node log (transport/R19.3)

- `add(row)` answers a seq that only grows; `all()` gives each row back exactly as written: text, numbers, `true` and
  `false` in their own types; a value not of its column's type and a field no column names go to `extra` and come back
  unchanged. A null row is an empty row.
- `byHash(hash)` the rows with that hash, never for `''`; `arrivals(since, limit)` the `dir: 'in'`, `outcome: 'delivered'`
  rows after `since`, oldest first, at most `limit`. There is no reader of owner rows (goal/G47.1, Q16).
- `untaken()` is the delivered arrivals of the last day with no `mark: 'taken'` row of the same hash, oldest first.
- `lastAt()` the newest `at`, `''` when empty; `count()`; `bytes()`.
- The file never grows past `MAX_DB_BYTES`: past it the oldest log rows go, never the one just written.

### `replay`, the recipient's replay index

- `ms(at)` takes a number as is, an ISO string as its milliseconds, anything else as 0.
- `seen(hash, at, now)` answers `'new'`, `'again'` once remembered, `'old'` past `WINDOW_MS` (one day) or for no hash,
  `'ahead'` past `SKEW_MS` (one hour) in the future.
- `remember` keeps a hash once; `sweep(now)` drops what is older than the window and answers how many; `rebuild(rows)`
  takes `{hash, at}` rows, skips a row with no hash, is safe to run twice, and answers how many it took; `count()`.

### `queue` and `backoff`, the post queue (cycle R16)

- `queue.put(row)` answers its seq, the next after the highest when none is given; a second put of the same hash
  changes only attempts and untilWall. `attempts(hash, n)`, `del(hash)` (whether it was there), `all()` in seq order.
- `backoff.put(relayUrl, toKey, untilWall, lastWait)` one row per pair, a second put replacing it; `del`; `all(now)`
  drops the ones run out by `now` first.

### `auth`, `bundles`, `entries` (apiAuth/G1.3, goal/G41.14, goal/G49.39)

- `grant(key, path, label)` adds a grant, and writes `label` as the row's `myLabel` only when it has none; a second
  grant of the same pair throws and leaves one. `has`, `paths` (sorted), `peer`, `all`, `knownPath`. `label(key)` is
  `null` for a key with no grant, else its myLabel, else its label, else `''`. `revoke` says whether it went;
  `relabel` refuses a key with no grant.
- `bundles.add(owner, label)` answers `{ owner, label }` and nothing else, no number (goal/G49.39, box v12); owner and
  label are its key, a second of them throws; `get(owner, label)`, `all` in label order, `del` takes its entries with it.
  `entries.add/get/del(owner, label, path)` answer `{ owner, label, path }`, bundle and path their key; `all`.
- `transaction(fn)` answers what fn answers, and rolls every write back when fn throws.

## What its test must try to break

A label downgraded by a less sure source; a silent caller marking somebody absent; firstSeen moved; a relay flag taken
away by a put; a non-boolean flag written; a row made for a blank key; a change event for a write that changed nothing;
a kept or owned row shed; an ignored row shed while an unflagged one is left; true read back as 1; a field lost; an
untaken packet that was taken, or a day old; the file past its cap, or the packet just written shed; a replayed hash
read as new; a queue put that resets a row's body; a grant label
overwriting the owner's name; a bundle's entries left behind; a transaction's writes kept after a throw; a reopen that
lost the rows.

## A field the code has and an old table lacks is added at start (goal/G47.4)

Andy: *"why would adding one field to a db table crash a node?????"*, *"and why does the node not just fucking add the
field???"*, *"fucking bullshit, adding a fucking field is not mending!!!!!!!!!!!!!!!!"*. An old node.db is made in the test:
a store opened, a contact row written, closed, and the faceable column taken out of that table (its indexes first).

- Opened again, the store comes up (before goal/G47.4 it threw "no such column: faceable", as Andy's node did).
- The column is there, 0 on the old row.
- The old row is kept as it was.

## The provider table's new column (goal/G49.49, box point 13)

- A node.db whose provider table lacks `refuseMultipleRequests` gets it at start, 0 on the old row, the row kept.

## The member roll into the contact roll (goal/G49.43, box v14)

Andy: *"a REALLY BIG ONE is this alignment of contact and member rolls, the relay.db right now holds 1 table, and i believe
its duties should be inside the contact table, where the "seen" name should be replaced by contact."*; *"i forgot about the
invite table, invite should be the nodes as well."*; *"i prefer speed, especially for a relay, that form of data loss dies not
concern me. a seating of a member can be re-done."* cw's names: `open(root).contact` (the row as before plus `member`,
`claimedAt` in ms, `faceEmail`, `email`, `emailVerified`, `faceLogins`), `.members` and `.invites` moved in with their API
unchanged, times in ms.

- Point 1: node.db holds the table `contact` keyed by `publicKey`, none of the old table in a new node.db; `contact` hands a
  row set by key back once, one row per key.
- Point 2: `contact` has the flag `member` and `claimedAt`, `faceEmail`, `email`, `emailVerified`, `faceLogins`, one `face`
  column, no `faceName` or `publicLabel`; on a plain node a row's member columns are empty.
- Point 3: an `invites` table of its own, keyed by `token`, no public key; the store hands `invites` and `members`.
- Point 5: `claimedAt`, `lastSeen` and `expiresAt` are INTEGER; an invite's time in ms reads back the same number.
- Point 6: a forgotten contact row's text and a removed invite's label leave node.db and its write-ahead files.
- Point 10: a sweep to nothing sheds every plain row and never a kept, owned or member one; the never-shed rows have a cap
  of their own, `MAX_NEVER_SHED` (a number above 0; its value the agents', set small in the test by `open(root, { maxNeverShed })`),
  and past it a keep, an own and a join (`members.put`) are refused, the rows held kept.
- Point 13: a face name is unique when set; many rows hold none.
- Points 4, 8, 18: the relay's own store folder is gone; no tracked file (code, tests, docs) names relay.db, or the old table as a
  table (SQL on it, its indexes, `store.seen`); no tracked script sets synchronous FULL. Not judged: `andy/`, publishdata's
  reports in `platform/`, each `test/script.json` (written by testicle and the gaps job, whose model may name a field `seen`), a root `(draft).md`, and this test, which names what it looks for. The store itself is judged: the
  rescue is gone from it (point 9: "After the flag day the rescue code is removed again, in this item").

### The relay's roll and waiting room in `node.db` (goal/G49.43, points 2, 3, 5, 12, 13)

Folded from the relay store's own test, which goes with that store (point 4); cw: *".members and .invites move into nodeStore
with relay/store's own API unchanged"*. The same calls on `nodeStore.open(home).members` and `.invites`, times in milliseconds,
the label column `label` and the face column `face`:

- `members.put` stores or replaces a member by key and answers its row, the label as given, no label `''`; put again with no
  card it keeps its card, with one it takes the new card; a row names no owner. `get`, `count`, `remove` as before.
- `members.byLabel(label, limit)` trims the label, compares exactly, two holders by default.
- `members.setFace` writes a face name and email, refuses a name another member holds, frees a name set to empty; `byFace`
  finds the holder. `members.setEmail` writes the email verified.
- `members.setFaceLogins` / `faceLogins` / `byFaceLogin`: a list stored and read back, a hash found whole only, a list gone
  with its row.
- `invites.add` / `get` / `all` (by expiry) / `byLabel` / `sweepExpired(ms)` / `remove` / `removeLabel`; a token added twice
  is refused and the first stays.
- `members.byKeys` and `members.each` are not carried over: no product script calls them.

- The old log (goal/G49.59, Andy 14:17): a node.db whose traffic table keeps its time as text drops it at open and makes a new one with the time as a number; no row is converted.

A node.db made before goal/G49.47 holds `spent` and `spentSince` in its provider and offer tables, the second NOT NULL with no default, and the code no longer writes them: every new provider or offer failed on that column (Andy: adding a provider answered *"the grants cannot be read"*). The test builds such a db with an old provider row and an old offer row, opens it, adds a provider and an offer, and finds the old rows kept with the new ones.

## isDiscFailure (goal/G49.75: the relay processor calls it; it was lost when the relay's own store was removed in goal/G49.43)

- `isDiscFailure(e)` says whether a write failed because the disc is full, read-only or out of reach: by the driver's code first (SQLITE_FULL 13, READONLY 8, IOERR 10, CANTOPEN 14, extended codes taken to their low byte), by the error's words when no code came (disk full, readonly database, ENOSPC, EROFS, EACCES, EPERM and the like); any other error is no disc failure. The relay processor answers a write it could not make with 507 when it says yes.
