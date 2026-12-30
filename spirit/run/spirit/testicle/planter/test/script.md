# spirit/testicle/planter/script.js

A suite's plants in a node's tree, put back by themselves. One suite runs at a time, so the suite that plants is the one that puts back; nothing else is tracked.

`planter(run, test)` answers `{ plant, keep, remove, restore }` for the tree at `run`:

- `plant(rel, text)` writes the file, making the folders it needs; the first time a file is touched, what stood there (or that nothing did) is kept;
- `keep(rel)` keeps what stands at `rel` without writing it, for a file another hand will change;
- `remove(rel)` takes a file away, kept the same way; a folder goes whole, every file under it kept, and comes back whole;
- `restore()` puts every touched file back as it stood before the first touch, removes the files that were not there, and the folders it made if they are empty; it runs once.

`restore` runs by itself at the suite's end (`test.after`, when the suite's reporter is handed) and when the process exits, also by an uncaught error. A path outside the tree is refused.

## Its test

`./script.js`: a planted file over an old one, a new file in new folders and a removed file are put back; a file planted twice goes back to what stood before the first plant; keep writes nothing and puts back a file another hand changed; nothing is planted outside the tree; a process that throws still puts its plants back; a removed folder comes back whole.
