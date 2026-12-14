# spirit/job/client/script.js — its own test

What a client knows of a node's jobs (goal/G41.28): every job the stream hands over, kept as it came, and each job's last
events (goal/G29.14). Owed since the rule *"every production script has its own test"* (goal/G47.1, box v72). It runs beside the real `spirit/client/script.js`; a job gone is handed to its translator's
`onDelete` as spirit.required.spirit.data hands it. The test reads through `spirit.required.spirit.data.job.data` alone.

- In node, requiring `spirit/job/script.js`, the one script that requires it (goal/G47.1), loads it.
- Every job is kept as it came, without `fromNode`; kept again, the row is replaced.
- **The node's own jobs carry one kind of news per event** (goal/G43.20): a permanent job keeps the newest of each kind
  on its one row.
- **Its events**: a job's app object, kept once until it differs; for `spirit.fs` the tree command its change carries
  (goal/G4.25); for a permanent job its data. The last `eventWindow` are kept, the oldest falling off the top.
- A job with no id keeps nothing. A job the stream deletes goes, and its events with it.
- Reads: `job(id)`, `jobs()`, `events(id)`, `find(test)` (the first, or null), `watch(fn)`, `watch(id, fn)` (that
  one job; goal/G43.32), `branch` under the node that served it. Another node's jobs are filed under that node.

## What its test must try to break

- A permanent job's earlier news lost to a later kind; an event kept twice; the window grown or cut from the wrong end.
- A deleted job's events left; a watcher heard after its release.

## A running job is not gone for a moment of silence (goal/G49.70)

Andy: *"the publishdata status comes and goes, and while gone it shows me its run button ... there must be an easy way to persist the status icon and its row ... while the job is active"*, *"maybe the status icon and row persist until an end-job message arrives?"*; cw: *"a job row that is gone or silent for a while is no proof the job ended; only its end told, or a long silence (60 seconds), ends it for the page"*. The jobs the page holds are read by four readers (the status bar icon, the status tab row, the ETA tile, the run panel button), so the rule is here, once.

- A job the stream deletes while it runs, no end told, still answers as running from `job` and `find`.
- It stays under sixty seconds of silence and goes after them, judged by the page's clock at the read (the test sets the context's `Date`).
- A job that told its end and is then deleted goes at once, with its events; a job that comes back after the delete is the row it sends.

The shape of the keeping (a timer, a stamp read lazily) is the build's; the test judges only what `job` answers at the read.
