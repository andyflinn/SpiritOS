# spirit/git/owner/script.js — its own test

The one owner check (goal/G49.75). Andy: *"git holds the public SpiritOS key of the repo owner (in spirit/repo/owner.json)"* (goal/G49.60), and *"it's the [pushorigin] that needs protection (against mistakes), ensuring that there IS a canonical version of script.json"*, while *"the labs repo NEEDS to be unrestricted"*. Publishdata, push origin and the repo's pre-push hook ask it; none holds a check of its own.

## Requirements

- It hands out `nodeOwnsSpiritRepo(clone, run)`, `nodeKey()`, `isRecord(file)` and `OWNER_AT`, the owner file's path in the repository: `spirit/run/spirit/repo/owner.json`.
- `nodeOwnsSpiritRepo(clone)`, the one place that answers it (Andy: *"one single place/function in SpiritOs that returns true or false: nodeOwnsSpiritRepo()"*), fetches origin's master and answers true when the key in origin master's owner file is this node's public key (its `identity.json` in its state folder; `run` names another run folder, the node's own when left out), and false otherwise: no owner file, no key in it, no identity, or another key. With no clone it asks the repository the node runs from.
- The owner is read from origin's master, never from the clone: a clone cannot make itself the owner by committing the file.
- `isRecord(file)` is true for a `test/script.json` at any depth, and false for any other file.

## Its test

`./script.js`: each case its own clone with a bare origin in this suite's temp folder. The exports; isRecord on records and near misses; nodeKey reads a run folder's identity, nothing for one with none; origin naming this node's key answers true; another key, no owner file, and this node's key committed in the clone only, false.
