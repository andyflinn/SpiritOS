# apiAuth.js: auth.bundle and auth.entry

`spirit/run/spirit/grant/auth/script.js` holds the auth branch's verbs. This spec covers its bundle verbs, `auth.bundle` and
`auth.entry`, and their tables in `node.db` (goal/G41.14, turned by goal/G49.39). Its test is `./script.js`. The grant verbs
are older and are covered in `spirit/test/`.

Andy, box: *"A bundle is a clearly defined subset of an API, with no ID (user, process or agent,....) tied to it."* No number
names a bundle or what it holds (goal/G49.39; Andy: *"ANY REFERENCE TO A BRANCH OTHER THAN BY spirit-path is absolutely and
profoundly IDIOTIC"*, *"branch paths are unique by definitions, so are verb names within a branch"*, *"wsl wins, and it is
equivalent to what exists without the fucking numbers"*).

## Requirements

- The two tables are branches of their own (goal/G49.21; goal/G49.39, box v12), each with search, get, add and delete, one
  verb per op, no number among their arguments:
  - `spirit/bundle/script.js`: `search { text?, owner? }`, `get { owner, label }`, `add { label, owner? }`, `delete { owner, label }`;
  - `spirit/bundle/entry/script.js`: `search { text?, owner?, label?, path? }`, `get`, `add` and `delete { owner, label, path }`.
- Each `<verb>.json` describes its verb and its request; the bundle's `add.json` names the owner; the bundle branch has no set
  and no rename verb (goal/G41.26, Andy: *"A bundles label is determined when it's added, and cannot be modified."*).
- The numbered branch table of old has no verbs left: its old branch folder is gone.
- `createApiAuth` answers `bundle(a)` and `entry(a)` beside grant and revoke, and no `branch`.
- The node keeps two tables in `node.db`, built from scratch (box v12; Andy: *"any data in branch and bundle table is
  considered 100% expendable"*), and makes the old `branch`, `bundles` and `bundle_paths` no more:
  - `bundle (owner, label)`, keyed by both; no id;
  - `entry (owner, label, path)`, keyed by all three; no id.
- `auth.bundle`:
  - `add {label, owner?}` answers `{ owner, label }`. An empty label, or none, is refused `bad-request`.
  - `get {owner, label}` answers `{ owner, label }`, nothing more; asked by a number it is refused `bad-request`; a bundle
    that is not there, `no-such-bundle`. There is no `set`: a set is refused `bad-request`, the bundle as it was, and
    tells nothing.
  - `delete {owner, label}` removes the bundle and every entry of it, and answers `{ owner, label }`.
  - `search {text}` answers `{ items, more }`, each item keyed by owner, a newline and label, its label the bundle as get
    shows it, best first; no words is every bundle. `owner` narrows it to that owner's bundles; none, or an empty one,
    narrows nothing.
- `auth.entry`: one path each, a branch's (all of it) or a branch's, a dot and one verb (that verb).
  - `add {owner, label, path}` answers `{ owner, label, path }`, no number.
  - `get {owner, label, path}` answers `{ owner, label, path }`, nothing more; `delete` removes that entry alone.
  - A path the bundle does not hold is refused `not-in-bundle` by get and delete.
  - `search {text, owner, label, path}` answers `{ items, more }`, each keyed by owner, label and path and labelled as get
    shows it. owner and label narrow to a bundle; a path keeps that path and the paths below it; an empty or absent filter
    narrows nothing.
- An entry is checked against the live tree when added (Andy: *"refused if the values are not valid"*):
  - a bundle that is not there: `no-such-bundle`; no path: `bad-request`;
  - a path no branch of the tree holds: `no-such-branch` (and only then);
  - a verb its branch does not serve: `no-such-verb`;
  - the same path twice in one bundle, or a path a wider entry of the bundle already covers: `already-in-bundle`. Another
    bundle may hold the same.
  - A wider entry added takes out the narrower ones it covers (box v12). A branch covers its own verbs, never a branch
    below it: `spirit.app` and `spirit.app.desk` are two entries.
- An op a verb does not know is refused `bad-request`.
- A bundle is not granted by reference: a grant made from it stays when the bundle goes.
- Every change is told, row by row, for the node to publish on its stream (goal/G41.14, Andy: *"EVERY FUCKING element
  MUST FUCKING LISTING to anything that changes their data set"*): `onChange(fn)`, `fn({ table: 'bundle' | 'entry', row })`
  for a row added, `fn({ table, row, gone: true })` for one deleted; a bundle's entries each told gone with it, a narrower
  entry a wider one takes out told gone; a refused add or set tells nothing.
- So is a grant (*"SO THE MOTHERFUCKING GRANS TABLE DOES NOT BUPLISH EITHER????"*): one made is told
  `{ table: 'grant', row: { key, path, label } }`, one revoked `{ table: 'grant', row: { key, path }, gone: true }`; a
  grant refused `already-granted` or a revoke refused `not-granted` tells nothing.
- The bundles and entries persist in `node.db`.

Who may call the verbs is the gate's: the owner, and whoever the owner grants them (Andy: *"can only be the node owner, until
the node owner grants access to those tables to someone else"*).

### The owner (goal/G41.25)

Andy, box: *"the bundle table gains 1 field: \"owner\", which can contains either \"node\" (default), or the name of an
appServer"*, *"the owner field can never be changed after a bundle is added"*, *"for bundles without a valid \"owner\" field,
the auth.bundle verb will replace the content of the invalid \"owner\" field with \"node\", incoming or outgoing"*. An app is
named by its dotted path (goal/G49.19), so an owner may hold dots (goal/G49.39).

- An add with no owner is owned by `node`. An add naming an app server, by a word or a dotted path, is refused
  `not-node-owned` (goal/G41.32): no verb makes a server's bundle; the test makes one in `node.db` directly.
- A set never changes the owner.
- Incoming: an add whose owner is not valid (empty, not a text, not a name) is owned by `node`, and the table keeps `node`.
- Outgoing: a kept row whose owner is not valid is answered `node` by search and on the stream.

### No bundle sync (goal/G43.20)

The box: *"the bundle sync goes altogether (Andy: \"just delete that file auth bundles, auth is the ONE api that REALLY can
do without.\"): apiAuth reads no <name>Bundles.json and keeps no bundles.json record any more"*.

- A boot on a tree whose app folder holds a `<name>Bundles.json` makes no bundle of it, and writes no `bundles.json`
  record anywhere.

### No entry carries an FS verb (goal/G43.20)

Andy: *"those owner only FS verbs are no longer needed, because not the api ID spirit.fs or spirit.api.desk ARE the path to
all those files, that's why they are now completely redundant."* The node's tree holds no `FS.` verb, so an entry naming one
is refused `no-such-verb`; the branch's own verbs make entries as before.

### Unique labels, and a user changes node-owned bundles alone (goal/G41.32)

The box: *"Bundle labels should be unique per owner."*; *"A user can only create, change and delete node-owned bundles and
branches, and sees the others read-only"*; *"no "old-data-rescue-missions""*.

- The same label again, by the same owner, is refused `label-taken` and no row is made. The same label under another owner
  is another bundle. Only the exact same label is a duplicate. A label is free again once its bundle is deleted.
- Through the verbs: a server's bundle cannot be deleted, nor entries added to it or deleted from it (`not-node-owned`); it
  is still read by get. On a node-owned bundle all of it works.

### A bundle names no verb its server no longer serves (goal/G47.5)

Andy: *"the bundles that are registered for desk are out of sync with the desk api, some test needs to assert that the
bundles don't specify and verbs that are not in the api (anymore)...."* A bundle gets an entry of `desk.chat.add` (served) by
the verb, and `desk.rule.add` (no longer served) planted in the table; the node starts again on the same table: the entry of
`desk.rule.add` is gone, the one of `desk.chat.add` stays.

### Every server's own bundle, enableRemote (goal/G47.5)

Andy: *"maybe appServer can add this bundles as \"enableRemote\", belonging to <appServerName>?"*; Q4: *"yes."*; *"nope
apiAuth still needs to do that automatically."*; and on its shape: *"if the bundle contains a branch only that can go into
grants as branch, since the auth system recognizes that when only a branch is named, it applies to all it's verbs."* A server
is a branch of the live tree that serves remote. On a fresh table with desk, testicle and files (no remote):

- desk has one bundle enableRemote owned by desk, holding one entry, its own path `desk`;
- testicle has its own the same way; files gets none;
- desk's enableRemote with an entry per verb, as an earlier node made it, is one entry, `desk`, after a restart;
- an app served by its dotted path, `spirit.app.desk`, gets its own, owned by `spirit.app.desk`, holding `spirit.app.desk`
  (goal/G49.39, box v12).

### No path is hard-coded ungrantable (goal/G49.25)

Andy: *"the only thing i'd hard-code protect from is ownership change, and the node has no verbs for that"*, and of the
owner-only guards: *"they go now"*. On a node serving them, a grant of `spirit.fs.load`, `spirit.fs.save` and
`spirit.fs.delete` to a peer is made and the peer holds exactly those; a grant of `spirit.contact.faceable` is made and held;
a peer not granted holds none of them.

## What its test must try to break

- A number anywhere: in a declared argument, an answer, a told row or a table column.
- A change, or a grant, not told; a refused one told; a narrower entry taken out without being told.
- An entry naming a bundle, branch or verb that is not there; a duplicate or covered path in one bundle; a wider entry that
  leaves the narrower ones; a branch taken as the cover of a branch below it.
- A bundle deleted with its entries left behind, or another bundle's entries taken with it.
- A filter that does not narrow, or an empty one that does.
- The old tables still made.
- An owner changed by a set; an invalid owner stored or answered; a search by owner that lets another owner's bundle through.
- A set that renames a bundle, or is told.
- An FS verb taken into an entry, or granted.
- A grant of the fs branch or of `spirit.contact.faceable` refused on a node serving them, or held by a peer it was not
  granted to.

## A grant's name (goal/G49.73)

Andy: *"I WANT TO SEE THE LABEL, IT IS VISIBLE IN THE CONTACT PICKER!!!! THE GRANT IS ADDED TO THE LIST, THE LABEL IS NOT VISIBLE"*.

- A grant names its peer by the contact picker's rule: your label of the contact, else the label the contact gives itself,
  else nothing; never the key. The told row of a new grant and every search row carry it.
- A label of yours given later names the grants at once; a grant never writes the contact's own label in as yours.
