# peerBranchSearch, for agents

Asks every contact the node sees present whether it serves this node the branch named, targetBranch, and keeps those that do as that app's list of nodes to work on (remote).

- Its id is spirit.job.peerBranchSearch, its folder spirit/job/peerBranchSearch.
- It is a cgi app, intrinsic, with no page: the node starts its script once per run, and one runs at a time.
- The app server starts it when an app is asked `remote` with no id.
- It writes the list into targetBranch's remote.json, leaving the chosen node as it is, and publishes it on targetBranch.
- A run ends within 5 seconds; a contact that has not answered by then, or refuses, is not in the list.

## Its verbs

- `run`: searches the contacts for targetBranch. Its file: `run.json`.
