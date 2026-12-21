# spirit/job/run/test/script.js

The test of `spirit/job/run/script.js`, the one function the job system starts every process with (goal/G49.60, issue 9): `run({ job, command, args, cwd, env, limitMs })`, `runSync({ command, args, cwd, env, input, limitMs, encoding })`, the one call for a program run to its end, and `endTree(pid)`, which ends a process and every process under it.

Only the job system spins processes (goal/G49.60; processRules asserts it); a script elsewhere asks `run` or `runSync` for its process.

- `endTree` ends a process and a process it started, detached.

- It answers a handle at once: `pid`, `kill()`, `write(text)`, `onLine(fn)`, `onMessage(fn)`, `send(message)` and `done`, the promise of `{ exitCode, ended, ms }`, `ended` being `exit`, `limit` or `cancelled`.
- A program that ends by itself answers its exit code and `exit`; `onLine` gets each line without its line end; `write` reaches the program's input; `cwd` and `env` reach the program.
- `limitMs` ends a program that runs longer (`limit`), and `kill` ends one (`cancelled`); both end the whole tree, a program it started included.
- `runSync` answers `{ exitCode, stdout, stderr, ended, ms }` and never throws: `input` reaches the program's input, `cwd` and `env` reach it, `limitMs` ends it (`limit`, exit code -1), a command that does not exist answers exit code -1 and empty output, and `encoding: 'buffer'` answers Buffers instead of text.
- Not pinned here: `send` and `onMessage` (the channel to a node program), a command that does not exist, and what `job` is used for; they wait for the box.
