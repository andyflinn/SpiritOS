# spirit/app/desk/engine/script.js: the desk server without plugins and team chat

goal/G43.22. Its test is `./server/server.js`: the tree read as it is, and a desk server of the tree started on a scratch state folder, asked through its own pipe.

The apps and plugin system is gone, with plugin support and the plugin folders: only goals, items and rules are left, and the verifier parts stay for now.

## Requirements

- The plugin folders are gone: the desk's own plugins folder, the one in its desk element, and `shell/stackFrameCheckDetail/`.
- `desk/server/server.js` mounts no plugin and asks none for a refusal; the desk's api serves no verb of a plugin (`stackFrameChecks.*`, `vision.*`, `fallout.*`).
- goal/G47.1, Q16: the desk's api serves `item.box` and no
  `item.box.search`.
- The desk's api is its interface, `spirit/app/desk/script.js`, read from disc once the scratch desk answers a call of its own: an
  app server answers no `api` since goal/G49.45.
- G0 is gone from the UI and the server, and kept in the database: `desk/server/server.js` names no `goal/G0`, and a fresh desk holds none.

## What went, in the desk's own test (goal/G47.4)

Moved here from `spirit/server/app/test/script.js`, being about the desk itself, not the app server:

- The desk server has no `bundled()` of its own.
- Nothing in the desk folder (its scripts and json, tests aside) names `DEPENDENCIES` or hands `serve()` a dependencies list.

## No core in the desk

Desk has no core designation for files and asks no grants for core files. The two columns left in desk.db are not filled with anything.

- Nothing in the desk folder (its scripts and json, tests aside) works out whether a file is core: no `coreFiles`, no `isCore`, no core grant, no core mark on a file.
- desk.db's `files` table keeps its `core` and `grant_status` columns, never altered; nothing reads them, and a new row carries a literal, NOT NULL allowing no less. The core grants already in the record stay.

## A job's output is not his word (goal/G49.49)

A line opening `from:` is a job's output: never the owner's word, green or Go, whatever it says. Desk gives it no
`add item` or `add goal` and lets it end none. On the scratch desk, a line of the owner opening `from:` that says
`add item`, `add items` or `add goal` lets no agent add; and after his own `add item`, such a line ends no grant.

## A job's reply is wrapped, and Desk writes it (goal/G49.51)

The verb `chat.reply {id, answer: {head, reply}} -> {change}` writes the `from:` line out of the head and then the
answer, or `Not answered: <why>`, into the item's chat, posted as the job output, as `chat.add` does for a `from:` line.
On the scratch desk, `chat.reply` of the owner writes `from: job/model/provider`, a blank line and
the answer, as Andy; a not answered head writes `Not answered: <why>` and no answer text; a cut short head writes the answer
that came; a reply saying `add item` lets no agent add and a reply after his own `add item` ends no grant; `chat.add` is
unchanged.
