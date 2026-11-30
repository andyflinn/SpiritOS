# spirit/bundle/entry/server/script.js — its own test

The spirit.bundle.entry branch's node work: a bundle's entries (goal/G49.39, box v12; Andy: *"ANY REFERENCE TO A BRANCH OTHER THAN
BY spirit-path is absolutely and profoundly IDIOTIC"*, *"wsl wins, and it is equivalent to what exists without the fucking
numbers"*). Judged on a scratch node at its one door.

## Requirements

- An entry is known by its bundle, owner and label, and one path: `spirit.bundle` for the whole branch, `spirit.bundle.search`
  for one verb. Nothing asked or answered carries a number; a bundle number given is no argument (no-such-argument).
- **add** puts a path into a bundle; one a wider entry of the bundle covers is refused already-in-bundle; a wider one takes out
  the narrower entries it covers; a path the node does not serve is refused no-such-branch.
- **get** by bundle and path answers owner, label and path; a path the bundle does not hold is not-in-bundle.
- **search** narrowed by bundle answers its entries keyed by path.
- **delete** by bundle and path takes that entry alone.
- spirit.branch's old verbs, add, get, delete and search, are no verbs of the node.

## What its test must try to break

A number anywhere in a request or an answer; a bundle holding a path twice.
