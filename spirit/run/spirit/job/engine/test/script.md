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

- **DEBUG off: nothing a process writes to stdout or stderr is in its job's log**, by console or written raw, a crash's
  included.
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

The provided node (goal/G49.70: a suite starts no lab node; everything it writes into the node's tree goes through the planter for the whole suite and is put back at its end), its planted server `zzserve` switched on; throwaway apps planted in its tree (`zzRun`, a cgi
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

- The node starts on a fresh tree, and every app server switched on starts again after a kill.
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
- the node killed (SIGKILL) and started again on the same tree, every app server starting again;
- `app.active` with names of no app (`..`, `../..`, `relay-state`, `process`, `../relay-state`, `zzserve/../../x`, `.`,
  empty, `con`, `zzserve/`, `a b`, `__proto__`): every one refused, and no folder appears at the run root;
- an app's folder taken away while it runs: the node still answers.

## The file watcher and the vendored libraries

They left job for the fs branch (goal/G49.15, box v16): their checks are `spirit/fs/server/test/script.js`, spec
`spirit/fs/server/test/script.md`.

## The mount part: the node starts a server from spirit/app/<name>/ (once in ./appServer.js, goal/G47.1)

The node starts a server from `spirit/app/<name>/` (goal/G43.12). Its test, once `./appServer-mount.js`, is a section of `./appServer.js`. It runs on the provided node, restarted with throwaway apps planted in its tree (`probe` with `server/script.js`, `quiet` a face alone, so neither a server nor a cgi app, `always` intrinsic with a server; all in the new format, goal/G49.38). The tree's own server app (`agent`) is not what it judges. Nothing is kept in the repo.

Andy: *"JUST loading functional server and associating the <name> as "branch" name, in the new namespace"*.

### Requirements

#### Starting and stopping

- It starts only if its folder holds `server/script.js` and `spirit/state/<name>/node.json` says `active` true. Neither alone starts it.
- `active` starts and stops it while the node runs, through `app.active`, with no restart of the node.
- `active` is the one switch. `node.json` holds no `running`. A killed server comes back and `active` stays true.
- `active` true starts it at every boot, after a clean stop and after a power cut that left its door behind. `active` false does not.
- Turning `active` off keeps the row in the list, with `active` false. A stopped server stays stopped.

#### What it is in the node

- `<name>` is its branch in the flat table, and its verb answers through the node.
- its branch is at its top, `api.js` beside `<name>.js`, as `spirit/<branch>/` has it (goal/G43.27). The interface reads the app folder, and so does `fs.load` of a path in it; the branch carries no FS set (goal/G43.20). A `branch/` folder beside it is ignored.
- `<name>.json` has no `kind` or `operated`. The node operates the server.
- The node starts an app server on its own node binary (`process.execPath`), never on a bare `node` looked up on the PATH: a node upgraded to a newer node otherwise runs its apps, testicle among them, on the older one still first on the PATH (Ubuntu, 2026-12-21: the node on 24, its apps on 22).
- Its module id is `spirit.app.<name>`.
- Its door is a socket in `spirit/state/<name>/`, on POSIX. None is in its `data/`.
- The node hands it `spirit/state/<name>/data` as `--state`.

#### Pages and processes

- A page binds the branch by its name, and its verb answers.
- `data.js` beside `<name>.js` is loaded and run by its api.js, the one script that requires it (goal/G47.1), on a page
  (binding the branch) and in a process (requiring the api.js; a tree app's too, the first with an api.js found, none named), and found for a client's cache: what a client kept of a sender in the new branch comes back at its start, as it does for a node branch (contact).
- The one `<name>.js` also runs on a page.

#### The start rule (goal/G43.20: "jobs.create starts only an app's own script, spirit/app/<name>/<name>.js, of an app whose <name>.json says node run true")

- A script of an app is refused and does not run, its server script included when its json says node mount and not node run.
- A helper of an active app is refused too: *"A second script in an app folder is therefore never started."*
- Refused and not run: a script of the shell, a file at the top of `spirit/app`, the same path in another tree, and a way out of an app's folder by dots.

#### What stays

- A script outside `spirit/app/` is refused `not-a-process`.
- A member without a grant is refused and no server is asked. A member granted `<name>.ping` reaches it.

#### Intrinsic (goal/G43.14)

- A server app whose `<name>.json` says `identity.intrinsic` true does not run from the boot, and nothing is written to its `node.json` (goal/G49.36: an intrinsic app server is installed but off by default).
- `app.active` with true starts it; with false it stops.

### The length of an ended job

goal/G49.70 (Andy: *"all time formatters will switch to that"*): the closing line of a job's log, `Job <status> at <time>, running for <duration>`, writes its duration with `spirit.formatTime`: milliseconds below a second (`'12 ms'`), the two largest units from a second up (`'1h 2m'`, `'0m 5s'`). The engine keeps no formatter of its own: `formatDuration` is gone and its old reading (`'5s'`, `'1h 2m 3s'`) with it. The test is `./script.js`, one test on the engine's own file: it calls `formatTime` and holds no `formatDuration`. A job that ends, to read the line itself, is not reached by the cgi runs of this file: a crashed process leaves its job running with an exit code.

### Not judged here

- What the box puts out of this item: bundles, the process-less face-app, the app key, faces and puppets, and a name in both places.

### The tick of a running job

goal/G49.70 (Andy: *"for jobs it knows are running it sends a tick every second to tell browsers the job is running"*, *"KISS!"*; box v52): for each job the engine holds running it sends, once a second, the message `{id, alive: true}` (two members, nothing else) on the stream; none for an id that is no job. The test reads the stream of the provided node until three ticks came, at most four and a half seconds, and counts three or more ticks of the running server app `spirit.app.zzserve`, none of `spirit.app.zznobody`. No tick for an ended job is judged here: the page drops a job five seconds after its last tick (`spirit/job/client/test`).

### No tick for a process that is gone (goal/G49.70, Andy: the node should know the process is not running and send no ticks)

A one-shot app (a cgi job: publishdata, gaps) keeps its own row at status running after its process has ended. The node knows its process: it ticks a job only while that job has something alive, a server app's process or a cgi run's. The test starts a one-shot app that lives six seconds: ticks while it lives (two or more within six seconds); its process has ended once a beat of the engine's tick loop (every running job ticks in the same loop) ticks the planted server and not the app; after that, none of the app while the server ticks three times more.

A one-shot app whose process exits and that is run again within two seconds never has its row say end in between (Andy: the gaps row left for a second between two scripts): once the row of an earlier run says end, the app that lives six seconds is run, run again as soon as a beat shows its process gone (within a second of the exit), and the stream from that beat holds no end for it until the second run ticked twice, past the two seconds the end waits; the row of an app that is not run again is ended two seconds after its process exits.

A server's report of its DEBUG writes `debug` into its app's `node.json` only when it differs from what that file holds, an absent `debug` counting as off: switched, the node keeps it (goal/G43.15, Q2 and Q3), and a server that starts with DEBUG off writes nothing, so a first activate leaves `node.json` with active, icon and label alone (Andy, Q7: *"it just holds active (boolean), icon (glyph), label(string)"*).
- Every program the job engine starts is hidden (`windowsHide`): on Windows a server a scratch node starts opened a terminal window of its own once testicle stopped preloading `spirit/testicle/hidden` (cw, goal/G49.75, 2026-12-21).
