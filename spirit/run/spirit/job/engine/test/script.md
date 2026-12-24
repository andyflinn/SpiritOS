# spirit/job/engine/script.js

The node's jobs. Its one test is `./script.js`, every test of `spirit/job/engine/script.js` in it, a section each below. It holds goal/G41.30, the review's RH1: *"jobs.create still spawns any program"*, as goal/G43.20
rules it: *"jobs.create starts only an app's own script, spirit/app/<name>/<name>.js, of an app whose <name>.json says node
run true; anything else is refused (another command, another script, an app without node run)."* Since goal/G49.32 (box v7:
*"the old run kind goes"*, the job engine's start of it with it) it starts no app at all: a cgi app's verb run is its Run. Raw calls to the
provided node's door. Each thing asked to run would write a marker of its own, so whether it ran is read from the disk, once a planted one-shot app (zzshot) has answered a call made after the ask: its answer comes from a process started after the ask, and a plain script started wrongly would have written its marker before it. What must not start at a boot or come back after a stop is judged while the planted server zzserve ticks two or three times, past the engine's one-second restart wait.

## Requirements

- **Another program is refused, and never runs**, a 4xx with a `code`: `/bin/sh` with a command line, `sh` from the path,
  this node's own executable given `-e` code.
- **This node's executable on a script that is not an app's own is refused, and never runs**: a script outside
  `spirit/app/`, a path climbing out of it, and a second script in a cgi app's folder (the box: *"A second script in an app folder is therefore never started."*).
- **A cgi app's own script, `cgi/script.js`, is refused `process-not-included`, and never runs** (goal/G49.32):
  by this node's executable and its path, by plain `node` as the app detail's Run once sent it, and as this node's own
  `spirit/server/script.js`, then `--app`, then that script.

## What its test must try to break

- A shell, or code on the node's own executable, run through spirit.job.create.
- A start of an app of the old run kind let through by any of those three ways.

## goal/G41.33: a process's console goes to null

The box: *"Console output goes to null by default, at the source, for every process, except node and relay. Only DEBUG turns
it on. A crash is no exception: the exit code is enough to tell us to fix it, and we debug it by hand."* Since goal/G49.32 the
processes the node starts are its apps' servers and its cgi apps' runs; each run is launched as every process is, on its app's
job, so the processes judged here are planted cgi apps, each switched on and run by a call of its verb run.

- **DEBUG off: nothing a process writes to stdout or stderr is in its job's log**, by console or written raw, but for one thing: a process that ends with an error has the last lines of its error output (20 lines, 4 KB at most) put in its job's log, so every crash says why (Q80, Andy, 2026-12-24: yes). What it wrote to stdout stays out.
- **What is structured stays**: the node's own lines, and a line the process published.
- **A run that crashes before it answers**: its call is refused, never answered started, and its job says its non-zero exit code.
- **A run that floods its console with 3 MB as it starts does not hang**: its run still answers started.
- **DEBUG on: the lines are in the log.**

## One-shot apps, registered by the node (goal/G43.19, box v16)

A cgi app (goal/G49.31, box v9; the one-shot kind's heir) is an app with `cgi/script.js` beside `script.js` and `client/script.js`, switched on. The box, 4: *"the node registers each one-shot app where it reads the manifests and starts the permanent ones ... Switched off, its row goes, and a call to it answers app-not-served"*.

The apps judged are the test's own, planted in the provided node's tree before it restarts (goal/G47.4; Andy: *"you make bloody well sure that such stupid hard-coded tests move"*): `zzshot`, a cgi app, and `zzserve`, a permanent server answering one verb, both in the one format left (goal/G49.38): `manifest.json` and folders. No app of the tree is named.

- The cgi app, on in its `node.json` at boot, is in the node's branch list (`spirit.branch`, goal/G49.45) with no `app.active` asked, the planted server beside it.
- Switched off, a call to it answers `app-not-served` and the tree holds it no more; on again, it is back with no restart.
- The attacker: a `cgi/script.js` with `script.js` and no `client/script.js`, one with `client/script.js` and no `script.js`, and a cgi app never switched on are not served, and their script never runs (a marker on the disc).

## A job's id is a route

goal/G43.20, its box. Andy: *"they're supposed to identify a "route" in the spirit-tree, NOT some invented number."*,
*"ALL job id's will be routes to either a node supplied api (spirit.fs, etc...) or an app supplied id
(spirit.app.<name>)"*, *"a job cannot start if it is already running"*, and *"cw, box that only jobs in the app folder
with node:run:true can be started with jobs.create"*.

The provided node (goal/G49.70: a suite starts no lab node; everything it writes into the node's tree goes through the planter for the whole suite and is put back at its end), the chat app server switched on (Q68, 2026-12-24: no planted server); throwaway apps planted in its tree (`zzRun`, a cgi
app; `zzMount`, a face app) and a script in no app folder. Never a live node.

### Requirements

- No job id is a minted number (`job_<n>`); every job id is a route, `spirit` then names, dot by dot; an app server's job
  is its route, `spirit.app.zzserve`.
- One job per branch (Q1, Q2, the box): the node's own jobs (kind `permanent`) are exactly `spirit`, `spirit.app`,
  `spirit.bundle`, `spirit.bundle.entry`, `spirit.contact`, `spirit.fs` and `spirit.grant`, each id the spirit path of a branch of the
  tree (goal/G49.39).
- A job carries no `type` field.
- `spirit.job.create` refuses another script, a face app's `element/script.js`, and another command; since
  goal/G49.32 it refuses a cgi app's own `cgi/script.js` too, `process-not-included`, and makes no job of its
  route. The one job per route a start held is a cgi app's run now, a second refused already-running
  (`spirit/app/adapter/test/script.js`).

### Owed, with the reason

- **Each event carries only its own news** (contact rows and hits, presence; server-stats and join steps under
  `spirit`; the app list and app faces under `spirit.app`). The box decides it, but the fields an event carries are the
  build's to name; a check written before them would guess an API. Asserted once the build names them.
- **The Icons app initializes from spirit/iconSet.json.** Its own test, `spirit/app/icons/cgi/test/script.js`, still reads
  `shell/icons/icons.js` with its run root one level short, and goal/G43.19 rewrites that app; the check belongs there.

### The attacker (rule/27)

- Ten starts of one run app at the same moment: none gets in.
- Refused, each: the mount app reached through the run app's folder (`../`); a second script in the run app's folder;
  an app whose json says `"run": "true"`, a string; an app script with no json; a link elsewhere to the run app's
  script; the run app's script with a trailing slash; no script at all; the run app's script under `/bin/sh`.
- Ids that are no route (`..`, `../spirit`, `__proto__`, `constructor`, `spirit.app.`, `spirit..fs`, `spirit.fs/../..`,
  empty, `job_1`, `spirit.app.zzRun.extra`), asked of `spirit.job.get` and `spirit.job.cancel`: no job found, nothing crashes, the
  node still answers.

## What spirit/state/<name>/ holds

goal/G43.20, its box. job.js makes each app's folder and starts its server. Andy: *"WSL, YOU BETTER MAKE FUCKING SURE YOU
GUARD FUCKING spirit/state/<name>/ and the rules relating to where things belong in that folder, AND you better not
fucking cheat with the fucking tests!!!!!!!!!!!!!!!!!!!!"*, *"put those in spirit/state/<name>/ since they belong to the
node."*, *"cache, which is written by spirit/server/app/script.js was ALWAYS supposed to go into spirit/state/<name>/cache/"*,
*"app data, which is written by the app, was ALWAYS supposed to go into spirit/state/<name>/data/"*.

A real node on a lab node reset to the files under test (goal/G47.3) with no `relay-state` in it; every app whose
`manifest.json` stands beside a `server/script.js` switched on, read from the app folders (Andy: *"where is the test that verifies that
an app who claims to be mountable, ACTUALLY can be mounted?"*), each judged on its own: it starts and answers its api.
Never a live node.

### Requirements

- The testicle-provided node is handed with no `relay-state` in its tree, and is never restarted by this suite (goal/G49.75, Q68, Andy, 2026-12-24: yes). The chat app server, switched on, whose process is killed is started again by the node as a new process at once, its `node.json` still `active` true; a server that ends again before it has run a minute waits 1 s, then twice as long each time, up to 60 s (Q79, Andy, 2026-12-24: yes).
- Each app switched on has its folder in `spirit/state/` (the box: "spirit/state/<name>/ holds node.json, cache/, data/,
  and on Linux door.sock"; Andy: "so far, so good."); an app with apps nested in its folder (testicle holds cognitive/job/gaps and job/publishdata) also holds their state homes there, under the same folder names, as statePath mirrors the app path. On Linux each server's `door.sock` is `spirit/state/<name>/door.sock`, waited for up to 10 s and judged once per app server, reported for its own script `spirit/app/<name>/<name>.js` (goal/G47.6: "the key then names the item that failed").
- That each app server starts and answers its interface, and that its own folder holds only `node.json`, `cache/`,
  `data/` and, on Linux, `door.sock`, is judged per app from its own manifest in `spirit/testicle/test/app/browser/mountRules/script.js` (goal/G47.4):
  this test keeps no list of the tree's apps.
- Every server is handed `spirit/state/<name>/data` as its `--state`.
- The node makes no `spirit/run/relay-state/`.

### What its test must try to break

- A server handed `spirit/state/<name>` itself as its state (its db then lands beside `node.json`): red, tried.
- A stray file in an app's state folder; a socket elsewhere; a `relay-state/` or `process/` made again.

### The attacker (rule/27)

After each, the layout holds (every app's folder only `node.json`, `cache/`, `data/`, `door.sock`; no `run:/relay-state`):
- an app server switched off and on again (the first the tree's manifests give, none named);
  its server stopped, the node's app client is told it is served no more (goal/G49.70), and spirit.branch leaves it out;
- an app server's process killed: the node starts it again, no restart of the node;
- `app.active` with names of no app (`..`, `../..`, `relay-state`, `process`, `../relay-state`, `zzserve/../../x`, `.`,
  empty, `con`, `zzserve/`, `a b`, `__proto__`): every one refused, and no folder appears at the run root;
- an app's folder taken away while it runs: the node still answers.

## The file watcher and the vendored libraries

They left job for the fs branch (goal/G49.15, box v16): their checks are `spirit/fs/server/test/script.js`, spec
`spirit/fs/server/test/script.md`.

## The boot: the node starts the app servers switched on

At boot the node starts, through the job engine, every app server whose `spirit/state/app/<name>/node.json` says `active` true, and no other (goal/G43.12). This is checked in the suite's own process, never by restarting the testicle-provided node and never with an app planted in it (goal/G49.75, Q68, Andy, 2026-12-24: *"yes"* to dropping the planted probe app and the node restarts, boot checked in the suite with the process start stood in, the checks that only a planted app could make dropped). The job engine is installed there with its process start stood in, on a scratch tree holding a node identity, the chat app's own manifest and server script, and chat's `node.json`; once the tree as the suite sees it lists the chat app, its `startNodeServers` runs.

- Chat switched on is started: its job has the module id `spirit.app.chat`, it runs on the node's own node binary (`process.execPath`), never on a bare `node` looked up on the PATH, and it is handed `spirit/state/app/chat/data` of that tree as `--state`.
- Chat switched off is not started, and no job of it is made.
- On POSIX, a door left behind by a server that died (a file at the path `pipePathFor` names) does not keep it from starting.

Switching on and off while the node runs, and the state layout through it, are the attacker's above and the cgi checks', on the tree's own apps.
