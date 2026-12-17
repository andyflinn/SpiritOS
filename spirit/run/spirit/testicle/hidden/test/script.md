# spirit/testicle/hidden/script.js

No test opens a window on the desktop (goal/G49.70, Andy: *"STOP, i have consol windows popping up all over my screen!"*, *"cw, fix it! my typing gets hijacked..."*).

Loaded, it wraps `child_process`'s spawn, spawnSync, execFile, execFileSync, fork, exec and execSync so every child they start gets `windowsHide: true`, unless its caller set `windowsHide` itself. The options keep everything else the caller gave; with no options, an options object is put in their place (before a callback, for exec).

testicle preloads it into every process it starts (`NODE_OPTIONS=--require=<this file>`, in the engine's suite environment), so it is there before a suite takes `spawn` out of `child_process`, and every child inherits it in turn. `hidden(fn, withArgs)` is exported for its test.

Handed a folder in the environment, SPIRIT_RUN_PIDS, it leaves an empty file there named by its process number, and one for every process it starts, at the moment it starts it: a process that takes a tenth of a second to load would else be missed by a stop that comes sooner. Windows hands a number out again once its process has ended, so testicle counts a number only for a process made before its file was written. Every node process a suite starts does so, also one whose parent has ended since, which on Windows nothing else can trace back to the suite: testicle ends it with the suite, and finds it when a suite leaves it running.
