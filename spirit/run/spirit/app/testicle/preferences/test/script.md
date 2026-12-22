# spirit/app/testicle/preferences/script.js — its own test

The preferences module, the first of the engine's other modules (goal/G49.60, issue 11).

- `open(file)` reads the preferences of testicle from its file once and answers `get()` and `set(given)`. A file that is not there, not JSON or not an object gives the defaults (interactive true, scriptJson false); a key that is not a boolean gives its default. Another name the file holds is not taken (goal/G49.75, box v40: no preference holds the lab nodes; testicle pauses while a publishdata job runs).
- `get()` answers a copy of `{interactive, scriptJson}`.
- `set(given)` refuses with `no-such-argument` (an error whose `refusal` is that code) a name the object does not hold, a value that is not a boolean, and a `given` that is not an object, changing nothing. Otherwise it answers `{preferences, was, changed}`: the new preferences, the ones before, and whether either differs. Only a change writes the file, `interactive` and `scriptJson` only, two-space indented with a newline at the end. It knows no debug: testicle is in debug mode in a lab tree, decided by its engine alone (goal/G49.75), so it hands out none, and a `debug` the file held is not written back.
- What stays with the engine: publishing a change on the stream, starting the runs a switch to auto owes, ending the run a switch to interactive ends. The module reads and writes the file and knows no app server, database or engine.
- The names are this test's suggestion; the engine's `PREFS_FILE`, `PREFS_DEFAULT`, `readPrefs` and the validation and write inside `setPreferences` are what it takes over.
