# The backup copies the node's state, one copy per call of run

goal/G43.23, item 5; goal/G49.31, box v9 (*"we abandon the one-shot app type. it becomes a normal cgi type app, where a special
verb \"run\" has the above negotiated features"*). Its test is `./script.js`: the tree's own `cgi/script.js` on a scratch node with
backup switched on, its state planted before the node starts, a config.json naming a spiritHome under the suite's temp folder.
Each run is asked as `spirit.app.backup.run` on the node; its outcome is read on the app's job, `spirit.job.get`.

The box of G43.23: *"backup copies nothing: it copies only its own state folder and reads a config path that does not exist"*.

## Requirements

- A call of `run` answers `{ started: true }` at once; a run asked while one runs is refused, `already-running`.
- Each run prints one line, on its job's console, saying what it wrote or that it checked.
- What the run did is on the app's job: `state` done (failed with an error), `lastCheck`, `lastCopy`, `lastError`.
- A file of another process's state, `spirit/state/app/desk/data/marker.json`, is copied into the backup.
- The node's `spirit/state/node.db` is copied through SQLite, its rows readable in the copy.
- No `identity.json` is copied.
- The backup lands under the `spiritHome` that `spirit/state/config.json` names, in the folder named by 12 hex of the
  sha256 of the node's public key, and nothing under the fallback `<home>/.SpiritOS`.
- Once a run has told its job its process is gone, so the next run is started.
- A run with nothing changed rewrites no file and says it checked; a file changed to the same size is copied again (the hash).
- A database whose new copy does not open never replaces the last good copy; the run says it kept it, and the job says failed.
