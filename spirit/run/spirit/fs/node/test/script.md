# spirit/fs/node/script.js — its own test

The node half of `spirit.fs` (goal/G49.2): in a node process `spirit.js` answers the fs verbs through it, on the
process's own disc, through `spirit/fs/fileSystem/script.js`. Owed since the rule *"every production script has its own
test"* (goal/G47.1, box v72). The reads are asked of this tree; the writes of a copy of it in the suite's temp folder,
in a process of its own, since the file system is pinned to the run folder it stands in.

- `spirit.requireScript('spirit/fs/node/script.js')` hands back `{ answer }`; `answer(verb, args)` is `{ status, body }`,
  what the node's verb answers, or undefined for a verb it does not answer (`search` among them).
- `stat`: 200 an fstat `{ size, changed, created }`, or, for a file not there or not served, 200 and the empty object (goal/G49.70: every verb answers a defined type, no loose ok). `load`: 200 `{ path, text }`, or 404 `not-found`
  for a file not there, or no path (goal/G49.63: the owner, `caller` absent or `owner: true`, reads a file never served to a page, and spirit/state/ too; a member, `caller` with a key and no owner mark, is judged as before: refused spirit/state/ and relay-state, everything that is on github being served to him, goal/G49.70).
- `save` and `delete`: 204 `{}` when done (a delete of a file not there too); 403 `forbidden` for the owner on a path of spirit/state/ alone, and for a member on core, vendored, sidecar, root and spirit/state/ paths (goal/G49.63); 400 `bad-path` for a name the disc will not take (a save onto a folder, a delete of one: goal/G49.70, 10279b22c); 500 `failed` for any other failure.

## What its test must try to break

- A refused write that still writes; a refusal answered in other words than the node's; a file of this tree written.
