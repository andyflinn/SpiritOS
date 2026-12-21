# spirit/testicle/child/test/script.js

The test of `spirit/testicle/child/script.js`, the one way a suite starts a child node (cw, goal/G49.75). Andy: *"hand-rolling SHIT in 100 copies"*; 136 launches in 61 suites each wrote `command: process.execPath` and read the answer themselves. A suite now names what to run and gets the answer; `childRules` holds every suite outside `spirit/job` to it.

- It starts node through `spirit/job/run`, so every child is hidden, noted in the run's pid folder and ended with its tree at its limit, as every process is.
- A `spec` names `code`, run as `node -e code`, or `file`, run as `node file`, or neither, `args` then being node's own arguments; `args` follow the code or file. Every other field (`cwd`, `env`, `input`, `encoding`, `limitMs`, `watch`, `detached`, `job`) reaches `spirit/job/run` as it is; a child has no limit unless `spec` names one.
- `run(spec)` runs node to its end and answers what `runSync` answers, plus `answer`. `runAsync(spec)` is the same as a promise, the event loop going on meanwhile. `output(spec)` answers the output of a child that ended well and throws otherwise, as `spirit/job/run`'s `output`. `start(spec)` starts a node that lives on, a server, and answers `spirit/job/run`'s handle.
- `answer` is the child's output read as JSON: the text after the last `@@` (`MARK`) when there is one, else the whole output, else its last line; `null` when none of these is JSON or the output is Buffers. A child that prints more than its answer marks it with `@@`.
