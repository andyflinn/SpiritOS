# spirit/app/testicle/runLimit/script.js — its own test

The run limit and its alarm, the second of the engine's other modules (goal/G49.60, issue 11).

- `open(file, say)` reads the limit of the whole run, in ms, from its file once (a count; a file that is not there, not JSON, or holds anything else gives 0, no limit) and answers `get()`, `set(x)`, `start()`, `end()` and `alarm()`.
- `set(x)` takes the whole part of what it is given (0 for what is no number), keeps it, writes the file as `{"runLimit": n}` and a newline, and answers it. A limit set takes effect at the next `start()`; the run going keeps the one it started with.
- `start()` begins a run: it says the empty alarm if one was told, and with a limit it arms a timer; when the limit passes it says `running everything took N ms and runs on, past its limit L`. `end()` stops the timer and says `running everything took N ms, past its limit L` if the run took longer than its limit, the empty alarm otherwise. `alarm()` answers the text last said.
- `say(text)` is called only when the text differs from the one last said, so the engine publishes on a change. The module knows no app server, database or engine; publishing `{testicle: {alarm}}` and `{testicle: {runLimit}}` stays with the engine, which calls `say` and reads what `set` answers.
- The names are this test's suggestion; the engine's `RUNLIMIT_FILE`, `readRunLimit`, `runLimit`, `runStarted`, `runAlarm`, `runAlarmTimer`, `alarmSay`, `wholeRunStarts`, `wholeRunEnds`, `runLimitGet` and the write inside `runLimitSet` are what it takes over.
