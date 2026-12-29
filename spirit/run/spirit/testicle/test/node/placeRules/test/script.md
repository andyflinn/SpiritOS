# The node place rules module

Its test is `./script.js`; the module is `../script.js`, its runner `spirit/testicle/run/node/script.js`.

Each module has its own test, planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `node`, own `true` (it turns the apps of its scripts on in its copy and writes the copy's environment).
- Handed two scripts in one run, it takes the one node its runner hands it for both, and starts no node of its own: every general test, browser, node or none, relies only on the browser and the node provided. On it, it turns on the apps of the scripts it judges (spirit.app.active, then their verb lists), as the node is reset.
- A planted script whose `module.exports` is its value keeps *"on the node, the script loads, answers at once and stands at spirit.<path minus spirit>"*; one whose `module.exports` is a promise is red on it.
- One pollution rule, the node's face of the page rules' window, console, interval and wire checks: the same pollution is judged in run://, on globalThis and on window. Loading a script, per script and over the whole tree:
  - leaves nothing new in run:// beside `spirit/` (judged for a program too);
  - prints nothing between the probe's start mark and its answer;
  - leaves no timer alive 200 ms after it answered that was not alive before;
  - opens no connection but through spirit: every socket connect and every fetch whose caller is neither `spirit/script.js` nor `spirit/client/script.js`. A fetch is judged where it is called; the socket it opens a turn later has no caller on its stack and is not judged again.
- Planted scripts writing a file, printing, leaving an interval and opening a socket are each red on that one and green on the other three; one calling fetch of its own is red on the wire; a planted script following the node's stream through spirit a turn after it loads, as `spirit/fs/dataset/script.js` does, keeps the wire.

## Its contract

It is the node general test: the checks that load a script on the node. A general test of a script requires it with spirit.requireScript(). Not every script must load in every environment; a script that is required must stand in the spirit object as these rules say.

The module holds all its checks; the copy of the tree is the module's, made once for the run. The module's own test is beside it, `test/script.js`.

    node spirit/testicle/run/node/script.js [<script> ...]

### Requirements

- Each script is required in a process of its own, in a copy of the tree, so a server script never starts on the live
  checkout. The copy is the tree of the node its runner hands it, with the apps of the scripts handed turned on (every
  app, handed none; a folder under spirit/app is an app only with its manifest.json, so a script of the adapter, the client or the manager turns nothing on) and its environment naming that node's port (an app's api.js binds its branch
  through the node, and goes red "this VM has no node" in a copy without one).
- No argument: every tracked product script but spirit.js; of those that load on the node, each answers spirit.requireScript at
  once and stands at spirit.required.<its path> (a branch's api.js, which binds its branch, judged by its place alone); a
  script that does not load on the node is left unjudged. Titles: *the world: the product scripts, each required alone on
  the node and on a page*, *the world: some of them load on the node*, *on the node: all that load answer at once and stand
  at spirit.required.<path>*.
- One script: *on the node: it loads, answers at once and stands at spirit.required.<path>*; a script that does not load
  on the node fails it, saying why. A program, a script that ends its process when loaded with nothing thrown (an app
  server with no --state), has loaded: a process that ends with nothing caught has loaded, whatever its exit code. It passes, its place not judged; on the whole tree it is left unjudged. Still loading after 20 s: a hang, red. Several scripts: each judged in this one run, its result reported for that script (testReport's opts.script), so a failure says which.
- A node-only script is tested by the none and node general tests; a script that is neither browser-only nor node-only is tested by all three kinds. Testicle hands this module no browser-only script.

### What its test must try to break

A script that answers a promise, or stands nowhere in spirit.required; a server started on the live checkout; a script
of several judged under another's name.
- Handed no script, it turns on the apps of the whole tree all at once and waits for verbs only from an app with a branch script, `spirit/app/<name>/script.js`: a face-only app has none, and waiting 15 s for each of them overruns the slow limit. It requires the product scripts as many at a time as the machine has processors, each in a node of its own, so the whole tree fits the long limit (a fixed eight at a time is too slow where a node starts slower); each later check is one verdict over all of them.
