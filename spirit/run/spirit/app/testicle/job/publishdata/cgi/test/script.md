# publishdata, an app of its own

Its test is `./script.js`: the tree read as it is, and the script run once with no argument from a folder that is no git clone, so it stops before it asks any node anything.

publishdata points at the correct files and folders. The user on each machine runs it when they choose; its running is out of the agents' hands.

## Requirements

- Run with no argument, as Run starts it, it does not stop at its usage: the node port comes from the node that starts it (`SPIRIT_CALLBACK_URL`), and it goes on to its first step.
- It reads testicle's `testicle.db` where testicle keeps it, its state `spirit/state/app/testicle/data/`: publish Data
  uses testicle data, and no other test database.
- `agentReadme.js` stands beside it in `spirit/app/testicle/job/publishdata/` and loads.
- No agent starts it: `deskClient.js` names no publishdata.
- NO AGENT AT ALL: publishdata works without any agent, and with testicle where a verifier would be; no verifier is named
  anywhere. It runs from any node, the owner's own included, which
  runs no deskClient. It asks no one for a name; every report and its commit message are named by the platform; its
  read-only asks are testicle's, which every node runs.

## The noSummary part: spirit/app/testicle/job/publishdata/cgi/script.js

Its test is the noSummary part of `./script.js`: the tree read as it is, comments left out.

### Requirements

- EVERY DOCUMENT SAYS WHEN, a date and a time: each document a whole run
  writes into `platform/<platform>/` (README.md, packets.md, platform.md, testState.md, generalTests.md, ownSuites.md,
  relayMemory.md) holds the day and the minute of a moment within the run, in UTC, in the README's form:
  `<Weekday>, <Month> <day>, <year>, <hh:mm> UTC`.

- IT PRINTS NOTHING: console output in DEBUG mode only, and logs go through spirit.publish. A whole run, a look
  and a failed run write nothing to stdout or stderr with DEBUG off; every line it has to say is its job's (progress, log, its end).

- publishdata posts nothing to the desk, no summary: its results are checked on GitHub.

## The run part: spirit/app/testicle/job/publishdata/cgi/script.js, run whole

One measurement run per platform, its data in `platform/<platform>/` (`windows`, `wsl` or `ubuntu`, by the machine): folders identifying the
platform, not the agent, repo://platform/windows/, repo://platform/wsl/ or repo://platform/ubuntu/, depending on where
publishdata runs; one single script for all machines puts the data into the repo. Run in a clone with its node up; the user
starts it with Run in its app detail, and its commit takes the commit check's standing grant for `platform/<platform>/`.

    node spirit/run/spirit/app/testicle/job/publishdata/cgi/script.js <port> [--asks N] [--only packets] [--out <dir>]

### Requirements

- Without a positive whole port, given first or handed by the node that starts it (`SPIRIT_CALLBACK_URL`), it exits 2 (its usage printed in DEBUG mode only). Outside a git clone (from the working folder): exit 1, its job
  failed with `not in a git clone`. A clone with no `spirit/run/spirit/state/node.db`: exit 1, its job naming where it looked.
- The output folder is `--out`, else `<clone>/platform/<platform>/`; the commit is the short HEAD of the tree the script
  runs from.
- **1, gone**: there is no harness step; nothing runs a harness and no worktree is made.
- **2, the packet figures**: N read-only testicle asks (`busy {}`, through the testicle branch on
  the spirit object, and nothing else asked; `--asks`, 20 by default), then the closing rows since
  just before them, from a read-only copy of node.db (the node holds it open): replies in, and requests out refused or
  unanswered. `packets.json` {platform, commit, measuredAt, asks, posts, waitMs {median, max}, flight {median, max} (ms
  less wait), retried (attempts > 1), refusals (by code, else outcome)} and `packets.md`. `platform.md` is written every run, titled by the platform, with no agent row.
- **3, the test state**: `testState.json` and `testState.md` from testicle's current tests, read only; no suite run. Its
  counts are testicle's current rows: every current test, the failed ones its reds, each named with its script and suite.
- The README beside them: its layout is below.
- ITS STEPS ARE ITS JOB'S PROGRESS: a one-shot script app (node:run:true) publishes what it is doing. Each step is published as `spirit.processJob.progress(done, 5, text)`, in order, the words the app
  detail's task row shows while it runs: the hold of testicle, the asks, the test state, the lab measurements, and, on a publish, the commit and
  push. A look publishes the first four. Started by hand, with no job, a progress the node refuses never stops a step.
- With `--only packets` or `--out` it stops there: exit 0, its job saying `written to <out>`, nothing committed, nothing posted.
- **4, otherwise**: zero posts is published too, and said on its job; of `platform/<platform>/` only the files it wrote are committed, never a tool of his in that folder (`git commit --only`,
  so what he had staged stays staged and uncommitted), message `publish: <platform> at <commit> (platform/<platform>/,
  the standing grant of goal/G4.33)`; pushed through pushorigin; nothing posted to Desk; exit 0.
- A run that fails ends its job failed, with the reason, never with no word of what failed: its job is told as processJob's `fail(e)`, status `failed` and `data.error` holding the
  reason, never left at its last step. Tried on the cheapest failure, a run outside a git clone; the stub logs `fail` and
  `report` as processJob's.

### What its test must try to break

- A row counted that is not a closing row, or one from before the run.
- Medians, worsts, retries or refusals miscounted.
- A look (--out, --only packets) that commits or posts.
- An agent's name asked for or written anywhere; an ask of the desk or of deskClient.
- A publish that commits his staged work, or anything outside platform/<platform>/ but platform/README.md, or a tool of his there.
- The node's own traffic log written.

### Not tested

A push refused, and pushorigin's own
behaviour, which is its own module's.

## The platform's folder, and always pushed

- It publishes to `platform/<platform>/` in the repository, the platform this machine is: `windows`, `wsl` (Linux under WSL) or `ubuntu`, never
  a folder named after the agent; its commit message names that folder.
- It commits and pushes always and reliably: another clone
  pushes a commit of its own to the origin meanwhile; published again, it exits 0, and the origin holds its new commit on
  top of the other clone's.
- Pushed even when another machine published its platform's line meanwhile, as publishdata writes the platform list after
  rebasing: the clone's base lists only the other platform, and the origin has moved on to a third platform's
  folder and its line; published, it exits 0, and the origin's platform/README.md lists every platform folder the origin
  holds.
- The member figure goes to the clone it publishes: publishdata writes the measured idle cost of a member into spirit/limits
  as a figure, committed with its run, in that clone and never in the real tree it runs from: the scratch clone holds the tree's limits file; after a whole run the real tree's file is byte for byte
  as it was, the clone's holds this platform's figure (a stream's cost for each of a seat's streams), and the commit carries it.
  If a run changed the real file, the test puts it back after.
- To master, whatever branch its clone is on: publishdata pushes to master. The scratch clone on a
  branch `side`, a whole run exits 0, the origin's master then holds its `publish:` commit, the origin holds no `side`
  branch, and the clone is still on `side` when the run ends; the last two judge only a run that published. The test puts the clone back on master after.

## The platform's README, and platform/README.md

Judged on what a run writes:

- `platform/<name>/README.md`, in this order: the title `# Info and Measurements on <platform-name>`; the paragraph
  `Measurements were taken on **<Weekday>, <Month> <day-number-in-month>, <four-digit-year>** for repository commit **<commit-id>**`
  (the run's day, the commit of the tree it runs from); `## The Machine the Measurements come from` with six bullets,
  `- **<label>**: <value>`, each from node.js's system info: OS/Platform, OS Version, Node.js Version, Total RAM (MB or GB,
  within 5% of `os.totalmem()`), CPU (its model and its number of cores), Architecture (`os.arch()`).
- `## Summary`, in this order: "A SpiritOS relay given 512 MB of RAM serves at least <busy> members with
  every stream full, and up to <idle> idle ones." (by the relay's own rule: the busy count more than 0 and no more than 512 MB
  holds of a seat's `SEAT_STREAMS` full backlogs alone, the idle count above it); `A SpiritOS node at rest uses <MB> MB of RAM.`; "A call to a node on its own machine answers in
  <ms> ms, the slowest in <ms> ms." (the median no more than the slowest); "A card request through a relay takes <ms> ms,
  the slowest <ms> ms; sealing and signing take <ms> ms of it." (the sealing and signing more than 0 and no more than the
  median); then the outstanding issues and, when any, the leading module and the leading suite (a test file, or a runner of
  `spirit/testicle/run/`): seven bullets, five with nothing red. The 120/720 rounds stand in the Summary as a table, judged in
  agentReadme's own test.
- No raw numbers: no json it writes holds a list of 100 numbers or more.
- `## Details`, after Summary, its bullets links to documents beside the README: the first `testState.md`, then a document
  of the general tests (each general suite, the number of production files it judges, its green and red counts), and below
  it a document of the own suites (each production script with its own suite, its green and red counts).
- `generalTests.md` gives each general test, as a table: reach, how many script files it tested; slowest, fastest, average;
  reds, greens, and their ratio expressed as probability of failure. The header `test | reach | slowest | fastest | average | green | red | probability of failure`, a row a general
  test found by its test cell: reach, the scripts it tested; slowest, fastest and average, its run per script from the ms
  testicle keeps on each script's suite row, in seconds as shown (one decimal, a whole number from 10 s), judged on suites with
  at least one timed script (at least one must be there); green and red; and the probability of failure, reds over reds and
  greens, as a fraction or a percentage, to its shown precision. Names and which suites are listed are not judged here.
- `testState.md` holds the reds and no table of the suites.
- Reds and greens marked with glyphs, which draw the eye to the faults: a general test's row with reds starts with ❌ and shows its red count as `❌ <n>`, a row with none starts with ✅;
  every line of testState.md's red list starts with ❌. Judged on the run's own data, at least one listed general test with reds and
  one without.
- `testState.md` starts with the ten scripts with the most severe reds (fewer when fewer have reds), the most severe first,
  no script twice, none left out that has a more severe red than one listed; each line the script, its most severe red
  (severity, test and suite) and its count of reds. Judged against the reds its `testState.json` holds.
- A publish commits `platform/README.md` beside its folder, and nothing else outside it: its title "Measurements exists for
  the following platforms", then one bullet per platform folder, `- [<name>](<name>/README.md)`, and nothing else. The
  test plants another platform's folder, published before, and both are listed.
- Every run is handed its measurement (`PD_MEASURED`, the stub below): `measure.js` has its own suite on the lab, and its lab
  run alone takes past the long limit on WSL; what publishdata writes of the figures is judged, and each run stays within the
  slow limit; the scratch clone's setup makes a bare origin and two clones with git, so it has the slow limit.

## Cognitive reds apart

publishdata is clear about the difference between cognitive reds and the others. The planted database holds three failed rows of a cognitive suite
(`.../cognitive/job/<name>.json`). `testState.json`'s tests, green, red and reds leave cognitive rows out and `cognitive` lists
the failed ones; `testState.md` lists them under `## Cognitive`, each line marked 🔵, and not under `## Red`; the README's count
of outstanding issues leaves them out.

## Called inside the test

As the classifier's suite does, the job is called inside the test on the provided node, no process started, no check weakened.
The script exports `main(argv, opts)`, which runs one publish and answers its exit code; started by the node, it runs the same publish.
`opts` may hand it its `cwd`, `env`, `runRoot` (the planted tree: testicle's database, `times.json`, `mode.json`, the node's
identity), `requireScript` (the testicle branch, the measurement and the app server's job and leave come through it), `callOutcome`,
`pause` (between busy asks), `exit` and `printErr`. Every timer, listener and temp folder a call made is
gone when it ends. The suite starts no process: its stand-ins log every ask, progress and job end, the stall
runs on the real clock with no stand-in clock, so nothing hides a timing failure: the run whose measuring never answers waits out a stall limit of 0.3 s, and the debug run is silent a real 0.09 s, under its stall limit of 0.18 s, and finishes (the silence the test stands in stays under the 100 ms of a fixed wait), the run's stdout and stderr are what the call wrote to them, a worker thread holds
the database locked for 300 ms, and one starts the launcher with --pipe. For a measuring that throws in a timer or rejects
unhandled, the suite takes its own crash listeners off for the call, so only publishdata's catches it. The test's git runs
with every `GIT_*` variable removed, and sets its user only on a clone whose own `.git` it made (under a hook's variables it would
otherwise set it on the real clone). The test state is judged against testicle's figures as they stood just
before the publish or as they stand now, since the node's testicle may write between the two; a testState.md line's script is the
one it names first, in backticks.

## It pauses testicle while it measures

If testicle is running, publishdata shuts it down for the duration, freeing all lab nodes: publishdata sets testicle to interactive, remembering how it was,
waits for the run in progress to end, measures on the free lab, and sets testicle back as it was, also when the run fails.
Judged on looks (`--only packets --out`), which measure as a whole run does. The stub's testicle answers as each case plants it:
`PD_INTERACTIVE=true` found interactive, else auto; `PD_BUSY_N` the number of busy asks that answer true first, a run in progress;
`PD_MEASURE_FAIL` makes the measuring fail. Its `preferences` sets the mode and answers it; every ask and the measuring are logged
in one order.

- Found in auto with nothing running, it asks testicle to go interactive before it measures.
- Found in auto, it sets testicle back to auto after it has measured, its last mode set.
- With a run in progress, between the pause and the measuring testicle answered busy, then not busy last: it waited.
- With a run in progress, its job says it waits for testicle (a progress text naming testicle and the wait), after the pause
  and before the measuring.
- A run whose measuring fails still sets testicle back to auto after the measuring.

Not asserted: that testicle has let its lab node go before the measuring. The stub has no lab, and the lab's locks are no cheap thing
to watch from here; testicle lets its node go once nothing is left to run, which the busy check stands for. The timed asks are
at least 3 busy asks, and its asks are busy and preferences only.

## The job shows which round runs

The user sees which test round is running with how many iterations, in informative updates that tell where publishdata is at,
never a message per second. measure tells its steps through its `say`; with `PD_TELL` the stub's
measurement replays the real sequence for the default divisor 4 (a lab node at rest, the lab relay, six lab nodes, the seven rounds
at 180 requests a sender, then what a member costs), and what reaches the job is judged on a look:

- the job's progress names each of the seven rounds, in order: 1, 2 and 3 pairs, then 3, 4, 5 and 6 nodes, each with its 180
  requests a sender;
- it names the member cost;
- the rounds come under step 3 of 4, measuring;
- a run publishes at most 40 progress updates, never one a second.

The words around the pairs, the nodes and the requests a sender are not judged.

## Run reaches it

A press of Run never gets `the app server is not running`. The node starts a cgi app through the launcher (`spirit/server/script.js
--app <script> ... --pipe <pipe>`), which requires the script: started so, publishdata's server must stay up and answer on its pipe.
No run is asked of it, so nothing is measured, committed or pushed.

## Testicle writes while it reads

A locked database does not leave a run without its test pages: with the database held in a write for four seconds, a look
still writes `testState.json`.

## The front page speaks of cognitive gaps

The README of a platform says a sentence about cognitive gaps.

A run that gives up, as one whose measuring never answers, sets testicle back to auto if it found it so.

## The cognitive gaps in testState.md are a table

A table titled by what every row repeats, explained, with the columns blue dot, file, highest confidence, highest severity. The highest confidence and severity of a file are over the gaps of the root `cognitive` in its
`test/script.json`. testState.json is unchanged.

testState.md keeps its numbers to two decimal places and shows no time in milliseconds, in its red list too. testState.json is
unchanged.

A human-readable date column is allowed in the table, not required; spirit/time's present forms serve, a time of day in them or
not.

## Three tables, one formatting

The cognitive table is sorted newest first. The red tables on top and at the bottom use the same formatting, both sorted by
severity, and the bottom one does not repeat the 10 most severe: the top table has one row per file, the ten files with the most severe reds,
`❌ | file | reds | highest severity | worst check (suite and title) | checked`; the one under `## Red` has one row per red,
`❌ | file | severity | red (suite and title) | checked`, every red but the ten shown on top, so none drops off the page. testState.json is
unchanged.

- Lab nodes and testicle.db: testicle makes sure publishdata and the test processes do not compete for lab nodes, and keeps testicle.db whole during a publishing run: testicle pauses by itself while the publishdata job runs, read from that job's row, stops a suite running when the job starts, and drops its world, answering busy until the world's process has exited, so publishdata takes no lab tree the world still holds; a publishdata that dies leaves no hold. publishdata holds nothing itself: in its first step it cancels testicle's run, sets interactive true and waits until testicle answers not busy, and puts the mode back after its last read of testicle's database, or on any way out. Its preferences asks carry interactive alone.

## The saved times

The cgi calls `times/script.js` `write({ms, steps})` at the end of a finished full run only: a failed or cancelled run writes nothing, and a `--only packets` run writes nothing. The planted tree gets a copy of the times module, and the file is judged in that tree: `spirit/state/job/publishdata/times.json` under it, so the cgi must reach its times module and its state folder from its own place in the tree, not through the real checkout.

- The failed runs and the `--only packets` run left no `times.json`.
- The finished full run wrote one: `ms` a positive number, `steps` five numbers, one for each step of the job.

## It does not start while classifications are owed

Publish data's run buttons and tiles are not shown while classification is owed. publishdata does not wait for the classifier: with scripts owed a classification, publishdata ends failed at once, its error saying how many, and measures nothing. The stub plants `PD_OWED` scripts owed in testicle's database.

- With three owed, the run ends failed, its error saying 3 scripts are still owed a class, and nothing is measured; it never holds testicle and never sets its mode.
- Found interactive with none owed, it sets testicle interactive before it measures and back after; its last mode set is interactive again.
- It reads the mode once, before any set.
- Found in auto, it holds testicle as well and puts it back to auto after it has measured.


## Its eta

publishdata tells its eta at every step, as the fourth argument of the progress it gives processJob: `times/script.js` `read(5, done, into)` from the saved `times.json`; no file, or another number of steps: no eta. The stub logs the fourth argument. The tests plant the file in the planted tree and take it away again; they come last in the file, after the whole run has written its own.

- No times.json: no progress carries an eta; a times.json of four steps: none either.
- A times.json of five steps: every progress carries a number, the eta of step k at most the saved times from step k on and no more than a minute under it (the time gone in the step), the etas never rising along the run, the first near the sum of all five.

## It stays live while it waits

The row in the status tab is live while the job is live. While it waits for the classification, the job speaks again as a progress of step 1 at every fall of the number owed, saying the number. With three scripts owed and one settled every 1.5 s, at least three progress of step 1 are told, and their words differ. The keep-alive (a job that waits speaks at least every 10 seconds): with nothing ever classified and the stall limit at 25 s, the stub stamps each progress, at least three of step 1 are told and none is further than 12 seconds from the one before.

## The mode survives a Cancel

Cancel kills the process and its whole tree, so its undo never runs. Before it first changes testicle's mode, publishdata writes `spirit/state/job/publishdata/mode.json`, `{"interactive": <the mode as read>}`, and it deletes the file once it put the mode back itself, in every end it still controls (done, failed, the classification that never falls). Testicle's server restores from the file when the job ends cancelled, stopped or failed with the file still there (its own test, in the engine's). The stand-in testicle logs the file's content at each set of the mode: the first set already sees the mode as found (true found interactive, false found auto), no set sees another content, and after the run the file is gone.

## A killed run leaves no hold

Testicle's pause follows the publishdata job's row: a run killed by Cancel ends its job, and testicle runs again by itself. No ask of publishdata holds or frees anything.

- With a run in progress, publishdata cancels it instead of waiting for it (the order is the one of Run All: cancel what runs, then go on). Its first step asks testicle `run.all.cancel`, then sets `preferences` interactive true, and only then measures. The stand-in testicle answers `run.all.cancel` with cancelled false and logs the ask.

A node whose public key is not the one in spirit/repo/owner.json on origin master publishes its platform's data all the same: it commits and pushes its platform files, and files no script record: publishing data is not the same as committing script.json files in the run://spirit tree. The red swaps the identity for another key and finds on origin master a new commit holding only platform files, and the job saying the script records were not filed.
