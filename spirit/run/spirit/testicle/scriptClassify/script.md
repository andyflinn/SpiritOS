# spirit/testicle/scriptClassify/script.js

The classifier (goal/G47.1, box v94, 1): a "special" general test under its own name, which testicle's server runs by
itself. It is named after no module, so `testModule.js` lists it in `SPECIAL`, not as a test, and the garbage rule keeps it
and this file.

    node spirit/testicle/scriptClassify/script.js [<script> ...]

## Requirements

- Andy: *"the script MUST be classified by loading it."* Each script given (none given: every tracked product script of
  `spirit/run/`) is loaded twice: once as a node script, in a worker thread of its own (eight at a time;
  goal/G49.8, a worker in place of a process: its own module cache and globals, twice as fast), and once in a page, a
  fresh bare page for each script (spirit.js alone, served by its scratch node from a test folder of the copy; plain scripts share a page's top-level scope, so one page for all would let one break the next), of
  its own scratch node (*"it ... runs where all tests run, in its own scratch node (booted once per run)"*), in headless
  Chrome. Run by testicle, it takes the node and Chrome testicle hands every run in place of its own (goal/G49.8; wsl:
  "handed testicle's world instead (as suites already are)"; Andy: "do it."): its scripts and bare page planted in that
  node's tree, the server of each app a handed script belongs to switched on there by app.active, no other, testicle's left off. That node runs on a copy of the tree as it stands, every file under spirit/run but the state folders and
  .git: a script not yet committed is classified too, and a test's scratch tree, with no git, classifies as well.
- The class from the two answers:
  - a crash on the node for lack of a browser function (`window`, `document`, ...), none in the page: browser-only;
  - a crash in the page for lack of a node function (`require`, `process`, `module`, `fs`, ...), or a script the node
    will not serve to a page at all (it answers 404), none on the node: node-only;
  - no crash in either: it runs on both, neither flag;
  - anything else, a crash in both among it: not classifyable.
- Its scratch node has on the server of each app a handed script belongs to (an app with a `server/script.js`), no other, testicle's left off (it would
  classify again inside this one): an app's `client/script.js` asks its branch's interface on a page, which a node answers only
  while that server is on. A page refused a branch's interface (*no interface for the branch …*, testicle's own) ran the
  script and has loaded it: the node refused, the script did not crash.
- No argument: every tracked product script, vendored code left out, as testicle never watches it.
- Started as a command it classifies the scripts of its arguments. A suite calls it inside itself with `main(scripts, { test, run, testicle })`: `test` the reporter its checks go to, `run` the tree the scripts are read from (the provided node's), `testicle` the object it tells `script.set` and `exposed.set`. Called so, it sets no exit code of the process that calls it. A node the test world hands out (SPIRIT_WORLD_ASK set) is up when handed, so it is not asked again whether it answers.
- A file in a test folder (a tool of the test system with a test of its own, `testReport.js`, `testModule.js`, or a
  general test) is never loaded: loading a test runs it. Tests and their tools run on the node: node-only, as
  `server.js` is.
- *"the node side counts only a thrown error, and reads its reason"*: the worker loads the script inside a try and tells
  what it caught; a worker that ends with nothing caught has loaded, whatever its exit code (an app server that exits at
  once, *"no --state"*, has loaded).
- *"a load that is not complete in 3 seconds counts as crash/hang: not classifyable"*, on either side.
- *"classify hard-codes server.js and relayServer.js as node-only"*: `spirit/server/script.js`, which the relay's server went into in goal/G49.25, is
  never loaded.
- One test per script, titled `it loads, so it can be classified`, severity 0.8 (*"its severity is 0.8"*), reported for that script (testReport's
  `opts.script`). Classified, it tells the node's testicle by its `script` verb, `{op: "set", script, browserOnly, nodeOnly}`
  and passes; not classifyable, it fails, saying what each load answered. A refusal of the verb fails it too.
- *"the classify failing: not classifyable. No Chrome: tough luck"*: no scratch node, or no Chrome, fails every script of
  the run.

## testicle's side (spirit/app/testicle/engine/script.js, served by its server/script.js as the script verb, op set; its test, ../../app/testicle/engine/test/script.md)

- *"the testicle server continues classifying until all scripts are classified before moving to actual testing"*,
  *"interactive or not (auto)"*: while any script row has reClassify set, the runner's next job is this suite, given every
  such script, and no other suite starts.
- *"a script that cannot be classified gets an error row in the testicle table ... That row prevents it from being tested
  in any other way"*: no suite, pressed or flagged, starts for a script whose current `classifyable` row is red.
- When a classifying run ends, every script of it whose bytes have not changed since it started has its reClassify
  cleared; one it reported nothing for is failed `classifyable` there, at 0.8. A script changed during the run keeps
  reClassify, and the next run takes it.
- This file changed: every script it judged with its older bytes is classified again, so no class and no red of an older
  classifier stands.

## What its test must try to break

A browser script called node-only, or the reverse; an app server called not classifyable; a load left running past 3 s;
server.js loaded; a classified script left with reClassify set; a script with a red `classifyable` row tested anyway; a
suite started while a script waits to be classified; testing held back for ever by a script that cannot be classified.
