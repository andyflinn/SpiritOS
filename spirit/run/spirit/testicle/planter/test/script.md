# spirit/testicle/planter/script.js

A suite's plants in a shared tree, put back by themselves (goal/G49.70, Andy: *"a suite also may fucking cleanup after itself"*, *"you can make an object that plants and automatically cleans up when it's deleted"*).

`planter(run, test)` answers `{ plant, remove, restore, root }` for the tree at `run`:

- `plant(rel, text)` writes the file, making the folders it needs; the first time a file is touched, what stood there (or that nothing did) is kept;
- `remove(rel)` takes a file away, kept the same way;
- `restore()` puts every touched file back as it stood before the first touch, removes the files that were not there, and the folders it made if they are empty; it runs once.

`restore` runs by itself at the suite's end (`test.after`, when the suite's reporter is handed) and when the process exits, also by an uncaught error, so a suite that forgets or crashes leaves the shared tree as it found it. A path outside the tree is refused.

- planted(fn, test) runs a plant step written with plain file writes (writeFileSync, appendFileSync, copyFileSync, mkdirSync, unlinkSync, rmSync) with every write inside the tree going through the planter, so all of it goes back at the suite's end; writes outside the tree are left alone.
