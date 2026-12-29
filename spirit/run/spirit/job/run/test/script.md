# spirit/job/run/test/script.js

The test of `spirit/job/run/script.js`, the one function the job system starts every process with: `run({ job, command, args, cwd, env, limitMs })`, `runSync({ command, args, cwd, env, input, limitMs, encoding })` and `runAsync`, its twin answering a promise, the calls for a program run to its end, and `endTree(pid)`, which ends a process and every process under it.

Only the job system spins processes (processRules asserts it); a script elsewhere asks `run` or `runSync` for its process.

- `endTree` ends a process and a process it started, detached.

- It answers a handle at once: `pid`, `kill()`, `write(text)`, `onLine(fn)`, `onStdout(fn)`, `onStderr(fn)`, `onMessage(fn)`, `send(message)` and `done`, the promise of `{ exitCode, ended, ms }`, `ended` being `exit`, `limit` or `cancelled`.
- A program that ends by itself answers its exit code and `exit`; `onLine` gets each line without its line end, output and errors together; `onStdout` and `onStderr` get each stream's text as it comes, a prompt with no line end included, for a caller that reads one stream or answers a prompt; `write` reaches the program's input; `cwd` and `env` reach the program.
- `limitMs` ends a program that runs longer (`limit`), and `kill` ends one (`cancelled`); both end the whole tree, a program it started included.
- `runSync` answers `{ exitCode, pid, stdout, stderr, ended, ms }`, `pid` the number the program ran under (0 when none started) and never throws: `input` reaches the program's input, `cwd` and `env` reach it, `limitMs` ends it (`limit`, exit code -1), a command that does not exist answers exit code -1 and empty output, and `encoding: 'buffer'` answers Buffers instead of text.
- `run({ ..., detached: true })` starts the program detached, its input and output closed, and unref'd, so it outlives the process that started it; `onLine` hears nothing, `pid`, `kill` and `done` hold as for any run. Every program `run` starts is hidden (`windowsHide`), detached or not: on Windows a detached program opens a console window of its own unless hidden, and no console window may open.
- `runAsync`, the same options, answers a promise of what `runSync` answers and never rejects; the program runs while the event loop goes on. Its `limitMs` ends the program's whole tree.
- `output(options)`, `runSync`'s options, answers the program's output when it ends well and throws otherwise (an exit code not 0, its limit, a command not there), the error carrying `exitCode`, `stdout` and `stderr`: the one place a caller that wants a failure to stop it gets that, instead of each test wrapping `runSync` its own way.
- Not pinned here: `send` and `onMessage` (the channel to a node program), a command that does not exist, and what `job` is used for; they wait for the box.
- Handed a folder in `SPIRIT_RUN_PIDS` (in the environment the program gets), `run` and `runAsync` leave there a file named by the number of each program they start, and `runSync` too; the file holds that program's command line, its command and arguments as a JSON list, so testicle can judge what a suite started: no suite starts a node, a browser or a relay, except the named exceptions (the relay suite, publishData). A program that outlives its parent is still known to the one who handed the folder: testicle names the leftovers of a suite this way. Every process starts through `run`.
