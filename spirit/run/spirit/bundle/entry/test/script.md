# spirit/bundle/entry/script.js — its own test

The `spirit.bundle.entry` branch's interface (goal/G49.39, box v12: *"spirit.bundle.entry (Andy: \"wsl wins\"): add/get/delete
{owner, label, path}, search {text?, owner?, label?, path?}"*). What each verb does is judged at the node in
`./server/test/script.js`; here the interface it declares, its documents, its client, and that a node serves it.

- It loads, and its verbs are exactly `add`, `delete`, `get`, `search`.
- `add`, `get` and `delete` take `owner`, `label` and `path`, all required: owner and path words, label a label.
- `search` takes `text`, `owner`, `label` and `path`, each optional.
- No verb takes a number, nor an argument named `id` (Andy: *"ANY REFERENCE TO A BRANCH OTHER THAN BY spirit-path is absolutely
  and profoundly IDIOTIC"*).
- Each verb has its `<verb>.json` beside the script, with a description and the request the script declares.
- The branch holds its `AGENTS.md` and `client/script.js`; requiring it brings the client to `spirit.bundle.entry.client`.
- On a scratch node: `spirit.bundle.entry` is served with its four verbs, `spirit.branch` is not; a get without its path and a get
  by a number are refused at the door, 400.

## What its test must try to break

A number or an `id` argument; a verb document drifting from the script; the old `spirit.branch` still served; a required argument
taken as optional.
