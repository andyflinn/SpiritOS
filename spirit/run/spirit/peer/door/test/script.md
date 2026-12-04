# spirit/peer/door/script.js

The door a member's `call` packet comes in by (goal/G49.45). Its gate is `answer(servers, ask, caller)`. This file specifies the gate
only where a requirement here names it; the rest of the door is specified by its earlier items in its own header.

## Requirements

### No FS set (goal/G43.20)

Andy: *"those owner only FS verbs are no longer needed, because not the api ID spirit.fs or spirit.api.desk ARE the path
to all those files, that's why they are now completely redundant."*

- `apiDoor.js` names no `FS.` verb.
- A member granted a branch reaches its verbs, and is served its tree.

### No verb is hard-coded the owner's (goal/G49.25)

Andy: *"the only thing i'd hard-code protect from is ownership change, and the node has no verbs for that"*, and of the
owner-only guards: *"they go now"*.

- **The star is granted as any verb**: a member granted `spirit.contact` or `spirit.contact.faceable` asking
  `spirit.contact.faceable` reaches the server; a member granted only `spirit.contact.get` asking it is refused `not-granted`
  with no server asked; the owner reaches it.
- A member granted `spirit.contact` is served a tree holding `faceable`; one granted only `spirit.contact.get` a tree holding
  `get` alone.

## What its test must try to break

- A granted faceable ask refused, or answered without the server being asked.
- An ungranted faceable ask let through, refused by any code but `not-granted`, or a server asked before the refusal.
- `faceable` missing from a granted member's tree, or present in an ungranted one's.
- The owner refused.

## A registered server goes by its name

goal/G43.12, the box: *"No gate changes for a caller: once a server is registered, the door and the grants go by its name."* (once in `./appServer.js`'s mount part, goal/G47.1). For a server `probe`: a member with no grant asking `probe.ping` is refused and no server is asked; a member granted `probe.ping` reaches it.

### The asks that say what a caller may reach (goal/G49.45, box v11)

Andy: *"if you're at a branch spirit.bundle then you would only as for verbs, if you're at the door, wouldn't you only ask
"branch"?"*; *"this, "rides in a post of kind 'api' ({ branch: { verb: args } }," is a pretty dumb duplication....."*. The
shapes agreed in the box's review, on the real branch `spirit.contact`, its verbs read from its own script.js:

- A call is `{ call: '<branch>.<verb>', args }` and reaches its server; the old nested `{ branch: { verb: args } }` reaches
  none, for a member or the owner. `'api'` and `{ api: { branch } }` are answered no list.
- `spirit.branch {}` answers `{ branches }`, sorted, cut to the caller's grants: granted nothing, `[]`; the owner named
  every branch.
- `spirit.verb { branch, which }` answers `{ verbs }`, sorted: `which: ''` all the caller holds, one verb alone by its name,
  an ungranted or unknown one `[]`.
- The door answers both itself: no server is asked.
- A refusal is judged the gate's only where the same member, granted the verb as well, reaches it.
