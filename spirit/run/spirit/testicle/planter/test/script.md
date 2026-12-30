# spirit/testicle/planter/script.js

A suite's plants in a shared tree, put back by themselves.

`planter(run, test)` answers `{ plant, add, keep, folder, link, hardLink, remove, restore, root, inside }` for the tree at `run`:

- `plant(rel, text)` writes the file, making the folders it needs; the first time a file is touched, what stood there (or that nothing did) is kept;
- `keep(rel)` keeps what stands at `rel` without writing it, for a file another hand will change: the engine suite keeps every `test/script.json` of its world so before `scriptJson.clear`, rather than planting each anew;
- `link(target, rel, type)` makes a link at `rel` to `target` (`type` as `fs.symlinkSync` takes it, `junction` for a folder on Windows), and `hardLink(fromRel, rel)` a second name of a file in the tree; both are taken away at restore, what they point at left alone;
- `remove(rel)` takes a file away, kept the same way; a folder goes whole, every file under it kept, and comes back whole;
- `restore()` puts every touched file back as it stood before the first touch, removes the files that were not there, and the folders it made if they are empty; it runs once.

`restore` runs by itself at the suite's end (`test.after`, when the suite's reporter is handed) and when the process exits, also by an uncaught error, so a suite that forgets or crashes leaves the shared tree as it found it. A path outside the tree is refused.

- planted(fn, test) runs a plant step written with plain file writes (writeFileSync, appendFileSync, copyFileSync, mkdirSync, unlinkSync, rmSync) with every write inside the tree going through the planter, so all of it goes back at the suite's end; writes outside the tree are left alone.
- during(run, test) does the same for the rest of the suite: from the call on, every write inside the tree (the six above, and symlinkSync and linkSync) goes through one planter; at the suite's end, or when the process exits, the file functions are the plain ones again and everything is put back. Folders named in its third argument, `{ leave: [rel, ...] }`, are left alone: writes there are plain and stay (job/engine leaves `spirit/state`, the node's own, to the world's reset).
- loadedBy(roots) answers, from the run folder, the files a process started on those scripts loads: each root, what it requires (a plain require of a spirit path, or spirit.requireScript), the spirit object's verb files (spirit/*.json), and the type rules a verb file or a type rule names, followed the same way; vendored code left out. A process that calls an app's verbs names their verb files among its roots. A test tree of a dummy holds these, not the whole tree.
