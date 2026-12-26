# spirit/job/peerbranchsearch/cgi/script.js — its own test

The cgi that searches the owner's contacts for peers serving a branch, and publishes the list under the target branch.

- Run by the owner alone: anyone else is refused `owner-only`.
- It asks every contact not away, keeps what it found, and publishes the new list under the target branch.
- A search that finds nothing new publishes nothing.
- It waits 3 s for a contact that does not answer, inside the 5 s a run may take (AGENTS.md), so a run with a silent contact ends before testicle's 5 s cut (goal/G49.75).

## What its test must try to break

A caller that is not the owner; a contact that is away being asked; a list published when nothing changed.
