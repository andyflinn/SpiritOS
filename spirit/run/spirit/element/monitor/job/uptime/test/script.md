# spirit/element/monitor/job/uptime/script.js

goal/G47.1, the box, the monitor tiles: spirit/element/monitor/job/ holds six variants of the value tile; each requires the jobs branch's interface and fills itself from the stats the node's spirit job publishes.

`spirit.required.spirit.element.monitor.job.uptime.create(container, { mode })` answers `{ destroy() }`; `mode` is handed on to the value tile.

Its test is `./script.js`: a real Chrome on a scratch node's face page, the node's own spirit job on the real stream.

## Requirements

- It loads through `spirit.requireScript` and places itself at `spirit.required.spirit.element.monitor.job.uptime`, with a `create`.
- It requires the jobs branch's interface, `spirit/job/script.js`, and the value tile, `spirit/element/monitor/value/script.js`.
- Mounted, it is a value tile in tile mode: its icon ⏱️, drawn by the icon element, and its label Uptime.
- Its value is how long the node has run, in its two largest units, worked out from the stats on the spirit job's row.
- A change written into the spirit job's row writes its value again at once, its stats unchanged.
- Destroyed, it leaves its container empty, and a later change of the row draws nothing.
- Its value is written by `spirit.formatTime` from the stats' seconds times 1000 (goal/G49.70, Andy: *"all time formatters will switch to that"*): the tile keeps no formatter of its own, and its reading stays what it was, `'3m 20s'`, `'2h 5m'`, `'4d 3h'`. The reading test compares the shown value with `spirit.formatTime` of the stats, the code test finds no day count of its own in the file.
