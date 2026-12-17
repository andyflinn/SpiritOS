# spirit/element/search/job/list/script.js, the Job Monitor's list

Its test is `./script.js`. The job search's list since goal/G43.32, the old job element before; its rows are `../../row/test/script.js`, its detail `../../detail/test/script.js`. The box (goal/G43.29, v3): *"Each works exactly as the old one, merely placed where it now belongs"*, *"What it draws is in separate files of spirit/element/, and the old apps' code moves there"*; Q1: *"a job row opens detail panel overtop of jobs."* Written from reading the old `shell/job/job.js`.

`spirit.required.spirit.element.search.job.list.create(container, { open })`, mounted alone in a box of a real Chrome on a scratch node's face page. A failed job and a running one come from two planted `node.run` apps, started through `spirit.job.create` as Run starts one.

## Requirements

- Every job of the node is a row, `spirit.fs` among them; its columns Status, Name, Kind, Progress, Updated; `spirit.fs` of kind node, running; a failed job shows ❌ failed.
- The kind filter, in order: all, node, servers, transient, failed (G29.16). failed lists the failed jobs only, node the node's own only, all every one again. A header row is no job and is never judged as one.
- One green dot, on the job that changed last (G29.14): when it hops, the row it leaves loses it (the rows' `mark`). Judged on every change to the list's rows, against the job the page heard last through its own watch on the job data beside the list's: the dot is on that job's row or on none, never on another, from before zzsleep is switched on until the page has heard zzsleep change and has seen the dot on the right row at least once. The provided node runs other jobs meanwhile, so zzsleep's row may be drawn only after another job has changed, and the dot rightly never stands on it.
- Given `face: 'dropdown'`, a closed field opening to the same list (box v123: every search has both); otherwise the pane.
- A job cancelled on the node repaints its row with no reload.
- A row press hands its key and a fill to the mounter's `open`; with no `open` handed, a panel of its own over the whole list, the job on it, its close bringing the list back.
- destroy empties its container; the page throws nothing.
