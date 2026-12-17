# spirit/app/testicle/client/script.js — its own test

What a client knows of testicle's server (goal/G41.28, goal/G47.1): its three tables, `script`, `suite` and `testicle`,
kept in its own store at its client (goal/G49.39, no level per serving node), and the monitor's one row. Owed since the rule *"every production script
has its own test"* (goal/G47.1, box v72). It runs in a window of its own beside the real `spirit/client/script.js`, the rows
handed in as the stream hands them; in node it is loaded with its interface, `spirit/app/testicle/script.js`, when the branch is asked for by its folder (goal/G49.27).

- It stands at `spirit.app.testicle.client`, on its interface (goal/G49.36); its `tables` are script, suite, testicle; `branch(table)` is
  `spirit.app.testicle/<table>`, `''` for any other.
- The translator (the box: *"the server, of course, publishes changes"*): a script row kept at `script/<name>`, a
  suite row at `suite/<key>` (or `script|suite`), a test row at `testicle/<key>` with `scriptName`, the script named by its folder, and `suiteName`, the suite by the folder it
  tests (goal/G49.36, box v11: *"no column shows script.js"*); a row published again is merged. Another
  module's rows, another table's, a row with no key write nothing.
- No level per serving node in memory (goal/G49.39; Andy: *"WE FUCKING ABANDONED IN-MEMORY PER-PEER CACHING."*), and the cache cap is
  512 KB on a page and 16 MB in a process: some 1.6 MB of test rows kept, what the client holds of its table weighs 512 KB at most
  on a page, and all of them stay in a process.
- What the cache sheds when it is full (goal/G49.70; Andy: *"highest weight script table. it ankers all keys in testicle"*, *"green
  suites and testicles 0.0, not interesting"*): script rows, the monitor's row and the preferences go last; then red suites, then red
  tests by severity; a suite neither red nor green goes before any red; green suites and green tests go first. Rows a search
  kept weigh as script rows do.
- Every suite, each once (the box: *"Every element of testicle's face updates itself in response to the server
  stream"*): a suite row with its script makes `suite/|<suite>`, script `''`; green when all its rows are, red and
  `still red` when any is, `needs running` when any is flagged, deleted only when all are.
- The monitor: `monitor.get()` is `{}` before anything; `busy` is what the stream last said; `last` is the last row
- `monitor.get().running` is what the stream last said runs (JSON: its suite, scripts, tests reported and script, or the classifier, its total, its count and script; `` when no run is active), and `monitor.get().owed` the suites and classifications owed, from their own message or from testicle's job's data a page connects with (goal/G47.4, the box, ### status bar).
  published, `{ table, key, change, at }`, change `updated` when not named; `monitor.watch(fn)` is told on every change
  and answers its release.
- The preferences (goal/G47.1, box v79, 4): `preferences.get()` is `{}` before anything, then what the stream last said, `{testicle: {preferences}}`, or what `preferences.keep(p)` kept; `preferences.watch(fn)` is told on every change and answers its release.
- `keep(table, rows)` merges a verb's answer into the table's branch, a test row with its names; a table it has not,
  rows that are no list, or rows with no key write nothing.
- `suite.watch`, `script.watch`, `testicle.watch` are each told `fn(key, row)` for their own table only, and answer
  their release.
- In node, requiring `spirit/app/testicle/script.js` loads it.

## What its test must try to break

A test row kept without its file names; every suite's row judged green while one of its rows is red, or deleted while
one still stands; the monitor's last change not following the stream; a table's watch told of another table.
