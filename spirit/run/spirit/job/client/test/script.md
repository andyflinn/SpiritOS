# spirit/job/client/script.js — its own test

What a client knows of a node's jobs: every job the stream hands over, kept as it came, and each job's last
events. It runs beside the real `spirit/client/script.js`; a job gone is handed to its translator's
`onDelete` as spirit.required.spirit.data hands it. The test reads through `spirit.required.spirit.data.job.data` alone.

- In node, requiring `spirit/job/script.js`, the one script that requires it, loads it.
- Every job is kept as it came, without `fromNode`; kept again, the row is replaced.
- **The node's own jobs carry one kind of news per event**: a permanent job keeps the newest of each kind
  on its one row.
- **Its events**: a job's app object, kept once until it differs; for `spirit.fs` the tree command its change carries; for a permanent job its data. The last `eventWindow` are kept, the oldest falling off the top.
- A job with no id keeps nothing. A job the stream deletes goes with its events when its ticks stop.
- Reads: `job(id)`, `jobs()`, `events(id)`, `find(test)` (the first, or null), `watch(fn)`, `watch(id, fn)` (that
  one job), `branch` under the node that served it. Another node's jobs are filed under that node.

## What its test must try to break

- A permanent job's earlier news lost to a later kind; an event kept twice; the window grown or cut from the wrong end.
- A deleted job's events left; a watcher heard after its release.

## A running job is not gone for a moment of silence

For a job it knows is running, the node sends a tick every second; the page takes a job with no tick for 5 seconds as no longer to be shown. The jobs the page holds are read by four readers (the status bar icon, the status tab row, the ETA tile, the run panel button), so the rule is here, once.

- A job the stream deletes while it runs, no end told, still answers as running from `job` and `find`.
- It stays for under five seconds without a tick and goes after them, judged by the page's clock at the read (the test sets the context's `Date`); the five seconds count from the last tick, or from the last row it sent when no tick came.
- A job's events are kept to eight kilobytes of lines (always the newest line, at most 256 lines), so one job changing hundreds of times with a fat row cannot fill the page's cache and push every other row out.
- A tick is a message `{id, alive: true}` taken like any job message (`takeJob`); it adds and changes no row, and a tick for a job the page does not hold makes none. The test feeds `alive: true`.
- A job is over when its ticks stop, and by nothing else: one that told its end and is then deleted is not running, and its row and events go when its ticks stop, like any other; a job that comes back after the delete is the row it sends.

The shape of the keeping (a timer, a stamp read lazily) is the build's; the test judges only what `job` answers at the read.

## running(id), the one question for a run in progress

A one-shot app's own row says running all the time, also when no run goes, so the row's status cannot tell a run from none; the job cache answers `running(id)`, and the bar's icons, the tab's rows and tiles and the run panel's buttons ask it. It is true for a row not ended (status not completed, failed, cancelled or stopped) whose own state is start, running or progress; false for the state end or done, for an ended row, and for an id the page does not hold; a running row the stream deleted still answers true for five seconds from its last tick. The test feeds the states and reads the answer.

## A running job is the last row the page sheds

The page keeps its rows within a cap (1 MB on a page) and sheds the oldest writes first, with no delete message. During a publish the file tree's own events (`spirit.fs`, up to 256 lines carrying every file change) grow the store within seconds, and a job that speaks seldom (publishdata, every 9 seconds) must not be shed with its icon, row and Cancel; a tick adds no row to bring it back. The job store ranks its rows so that a running job is shed last, an ended job before it, and the file tree's events first. The test runs in a process with a cap of 20000 bytes: a running job written first survives 300 file events, and past the cap ended jobs go before it, only some of them (the cap is a cap, not a wipe).
