# spirit/app/testicle/engine/processes/script.js

The list of every process of the machine, for testicle's engine (goal/G49.70). The engine asks for it before and after every run, to end what loiters, and after every suite, to see what it left running.

- `list()` answers a promise of rows `{ pid, parent, made, line }`: the process, its parent, the moment it was made in milliseconds (0 where the system does not say) and its command line on one line. It answers null when no list could be made; the engine then ends nothing.
- `close()` ends the shell it keeps. The next `list()` opens another.

On Windows one hidden PowerShell is kept open while testicle runs and asked again and again: a new PowerShell for every list took 0.9 to 1.0 s on Andy's machine, the kept one 0.25 s. The process that asks is never blocked: before this, the node answered nobody for that second before every run.

Lists asked at once are made one after the other. The end of a list is marked with a fresh random word, because the list itself holds the command lines of other processes, and one of them may hold any fixed word.
