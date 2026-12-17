# The node place rules module

goal/G49.27, step 2b. Its test is `./script.js`; the module is `../script.js`, the whole of the old -node runner of spirit/test/ (it had no parts) moved into a rule module, its runner now `spirit/testicle/run/node/script.js`.

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `node`, own `true` (it turns the apps of its scripts on in its copy and writes the copy's environment).
- Handed two scripts in one run, it takes the one node its runner hands it for both, and starts no node of its own (goal/G49.70, Andy: *"all general tests broswer or node or none, MUST rely only on the browser and the node provided"*); on it, it turns on the apps of the scripts it judges (spirit.app.active, then their verb lists), as the node is reset.
- A planted script whose `module.exports` is its value keeps *"on the node, the script loads, answers at once and stands at spirit.<path minus spirit>"*; one whose `module.exports` is a promise is red on it.
- One pollution rule, the node's face of the page rules' window, console, interval and wire checks (goal/G49.42; Andy: *"the equivalent form of pollution can be in run://, on the window object or the node's"*, *"are you going to apply all those rules to run://, gobalThis AND window??????"*, *"GO!"*). Loading a script, per script and over the whole tree:
  - leaves nothing new in run:// beside `spirit/` (judged for a program too);
  - prints nothing between the probe's start mark and its answer;
  - leaves no timer alive 200 ms after it answered that was not alive before;
  - opens no connection but through spirit: every socket connect and every fetch whose caller is neither `spirit/script.js` nor `spirit/client/script.js`. A fetch is judged where it is called; the socket it opens a turn later has no caller on its stack and is not judged again.
- Planted scripts writing a file, printing, leaving an interval and opening a socket are each red on that one and green on the other three; one calling fetch of its own is red on the wire; a planted script following the node's stream through spirit a turn after it loads, as `spirit/fs/dataset/script.js` does, keeps the wire.

## Its contract, as the old runner's spec said it (moved here, goal/G49.27, step 3: the runners of spirit/testicle/run/ have no part of their own)

The -node general test beside spirit.js (goal/G47.1, box v94, 2: *"there will be, from now on only 3 types of general
tests"*, *"existing general tests fold into the appropriate of the 3 new general test name-formats"*): generalRules'
checks that load a script on the node (goal/G43.32, the box, testing point 3; Andy: *"a general test for any
scriptFile.js is to spirit.requireScript() it."*, Q5: *"I'm NOT demanding that all scripts load in all environments, I'm
demanding that they're placed in the spirit object according to these rules IF they are required."*).

**Its rule module** (goal/G49.27, step 2b): this file is the runner of `spirit/testicle/test/node/placeRules/script.js`, which holds all its checks, every title kept; the copy of the tree is the module's, made once for the run. The module's own test is beside it, `test/script.js`.

    node the old -node runner of spirit/test/ [<script> ...]

### Requirements

- Each script is required in a process of its own, in a copy of the tree, so a server script never starts on the live
  checkout. The copy is the tree of the node its runner hands it (goal/G49.70), with the apps of the scripts handed turned on (every
  app, handed none; a folder under spirit/app is an app only with its manifest.json, so a script of the adapter, the client or the manager turns nothing on) and its environment naming that node's port (goal/G47.1, cleaning: an app's api.js binds its branch
  through the node, and one went red "this VM has no node" in a copy without one).
- No argument: every tracked product script but spirit.js; of those that load on the node, each answers spirit.requireScript at
  once and stands at spirit.required.<its path> (a branch's api.js, which binds its branch, judged by its place alone); a
  script that does not load on the node is left unjudged. Titles: *the world: the product scripts, each required alone on
  the node and on a page*, *the world: some of them load on the node*, *on the node: all that load answer at once and stand
  at spirit.required.<path>*.
- One script: *on the node: it loads, answers at once and stands at spirit.required.<path>*; a script that does not load
  on the node fails it, saying why. A program, a script that ends its process when loaded with nothing thrown (an app
  server with no --state), has loaded (box v95, 1: *"A process that ends with nothing caught has loaded, whatever its exit
  code"*): it passes, its place not judged; on the whole tree it is left unjudged. Still loading after 20 s: a hang, red. Several scripts: each judged in this one run, its result reported for that script (testReport's opts.script), so a failure says which.
- *"node only scripts are tested by -general AND -node general tests ... if a script is NOT browser only AND NOT node only,
  it will be tested by all 3 categories"*: testicle hands it no browser-only script.

### What its test must try to break

A script that answers a promise, or stands nowhere in spirit.required; a server started on the live checkout; a script
of several judged under another's name.
- Handed no script, it turns on the apps of the whole tree all at once and waits for verbs only from an app with a branch script, `spirit/app/<name>/script.js`: a face-only app has none, and waiting 15 s for each of them overran the slow limit. It requires the product scripts as many at a time as the machine has processors, each in a node of its own, so the whole tree fits the long limit: eight at a time took 18 s on Linux and passed 30 s on Windows (cw), where a node starts slower; each later check is one verdict over all of them.
