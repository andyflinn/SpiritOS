# spirit/testicle/loadProbe/script.js

One load of one script in a fresh node, and what that load did. The two node rules that loaded each script on their own
(`spirit/testicle/test/any/pollutionRules`, its global object check, and `spirit/testicle/test/node/placeRules`) read
their facts from it, so a script is measured one way only; the classifier's node side may call `measure` itself.

- `askOf(RUN, rel)`: what to ask for `rel`: `{ rel, iface }`, `iface` true for an `api.js` or a branch's `script.js`,
  whose value may come as a promise.
- `measure(ask, write, before)`: loads the script through `before.spirit.requireScript`; `before` holds the names on the
  global object and on `process` taken before spirit was loaded (`g0`, `p0`), the spirit object and the error its load
  threw (`errText`); a caller with no `g0` or `p0` has them taken at the call. `write` gets each line (stdout if none). Writes
  `@@start`, then `@@names{ errText, g, p }` right after the load (the names it added), then waits for an interface's
  promise, then for the timers its load set to run, at most 200 ms (a timer still running at 200 ms is counted in `timers`), writes `@@names{ errText, g, p }` again, so a name put there later, in a timer or after a promise, is told too (goal/G49.75, Andy: *"no global name littering, not in broser NOT in node, NOT in run://"*), and writes `@@{ err, errText, g, p, promise, placed, timers, wire }`, its `g` and `p` from that later read: `placed` the value standing at
  `spirit.<path minus spirit>`, `timers` the timers left, `wire` the connections opened not through spirit.
- `spawned(run, ask)`: `measure` in a node of its own in `run`, its text handed with `-e` behind a prelude that takes the
  names and loads `run`'s `spirit/script.js`, killed after 20 s. Answers its
  facts with `names` (the last `@@names` it told), `printed` (what the load wrote between `@@start` and its facts) and `runNew` (entries new beside
  `spirit/` in `run`); a load that never told its facts is `{ program: true }`, its `names` told as its
  process ended when the script ends the process itself (an app server started without its state folder), a hung one `{ err: true }`.
- `placeKeys(rel)`: the keys under `spirit` a script stands at.
