# publishdata, an app of its own

goal/G43.21. Its test is `./script.js`: the tree read as it is, and the script run once with no argument from a folder that is no git clone, so it stops before it asks any node anything.

Andy: *"spirit/app/testicle/job/publishdata/publishdata will be fixed to point at the correct files/folders"*, and *"the Andy user on each box will run those scripts when he feels like it, that will take the running of those scripts out of the agents hands. much simpler."*

## Requirements

- Run with no argument, as Run starts it, it does not stop at its usage: the node port comes from the node that starts it (`SPIRIT_CALLBACK_URL`), and it goes on to its first step.
- It reads testicle's `testicle.db` where testicle keeps it, its state `spirit/state/app/testicle/data/` (Andy: *"publish Data
  uses testicle data."*), and no other test database.
- `agentReadme.js` stands beside it in `spirit/app/testicle/job/publishdata/` and loads.
- No agent starts it: `deskClient.js` names no publishdata.
- NO AGENT AT ALL (goal/G47.1: Andy had publishdata work without "agent", and with testicle in place of the deleted verifier,
  named nowhere since goal/G49.41; and *"MAKE SURE THESE OLD DECISIION ARE IN THE TESTS FOR publishdata!"*): it runs from any node, Andy's own included, which
  runs no deskClient. It asks no one for a name; every report and its commit message are named by the platform; its
  read-only asks are testicle's, which every node runs.

## The noSummary part: spirit/app/testicle/job/publishdata/cgi/script.js

goal/G43.22. Its test is the noSummary part of `./script.js`: the tree read as it is, comments left out.

Andy, the box: *"the apps and plugin system goes."*, *"there will only be goals, items and rules left, plus the verifier stuff can stay for now."*

### Requirements

- EVERY DOCUMENT SAYS WHEN (Andy: *"still just a date on the published documents and no time...."*): each document a whole run
  writes into `platform/<platform>/` (README.md, packets.md, platform.md, testState.md, generalTests.md, ownSuites.md,
  relayMemory.md) holds the day and the minute of a moment within the run, in UTC, in the README's form:
  `<Weekday>, <Month> <day>, <year>, <hh:mm> UTC`.

- IT PRINTS NOTHING (Andy: *"console in DEBUG mode is acceptable, nothing else. logs go through spirit.publish"*): a whole run, a look
  and a failed run write nothing to stdout or stderr with DEBUG off; every line it has to say is its job's (progress, log, its end).

- Andy: *"publishdata summary is no longer needed, i only check on github."*: publishdata posts nothing to the desk.

## The run part: spirit/app/testicle/job/publishdata/cgi/script.js, run whole

One measurement run per platform, its data in `platform/<platform>/` (`windows`, `wsl` or `ubuntu`, by the machine; goal/G47.1,
box v104-105: *"folders identifying the platform, NOT the agent"*, *"repo://platform/windows/, repo://platform/wsl/,
repo://platform/ubuntu/, depending on where publishdata runs...."*; goal/G4.33; Andy: "so one single script for all of you
puts the data into the repo"). Run in a clone with its node up; since goal/G43.21 Andy starts it with Run in its app
detail (*"the Andy user on each box will run those scripts when he feels like it"*), and its commit takes the commit
check's standing grant for `platform/<platform>/`.

    node spirit/run/spirit/app/testicle/job/publishdata/cgi/script.js <port> [--asks N] [--only packets] [--out <dir>]

### Requirements

- Without a positive whole port, given first or handed by the node that starts it (`SPIRIT_CALLBACK_URL`, goal/G43.21), it exits 2 (its usage printed in DEBUG mode only). Outside a git clone (from the working folder): exit 1, its job
  failed with `not in a git clone`. A clone with no `spirit/run/spirit/state/node.db`: exit 1, its job naming where it looked.
- The output folder is `--out`, else `<clone>/platform/<platform>/`; the commit is the short HEAD of the tree the script
  runs from.
- **1, gone**: the harness step went with the old harness (Andy's commit "KILL!", e9c6cb8c, removed
  the old measurePlatform script); nothing runs a harness and no worktree is made.
- **2, the packet figures**: N read-only testicle asks (`busy {}`, through the testicle branch on
  the spirit object, and nothing else asked; `--asks`, 20 by default), then the closing rows since
  just before them, from a read-only copy of node.db (the node holds it open): replies in, and requests out refused or
  unanswered. `packets.json` {platform, commit, measuredAt, asks, posts, waitMs {median, max}, flight {median, max} (ms
  less wait), retried (attempts > 1), refusals (by code, else outcome)} and `packets.md`. `platform.md` is written every run, titled by the platform, with no agent row.
- **3, the test state**: `testState.json` and `testState.md` from testicle's current tests, read only; no suite run. Its
  counts are testicle's current rows: every current test, the failed ones its reds, each named with its script and suite.
- The README beside them: its layout is box v170's, below.
- ITS STEPS ARE ITS JOB'S PROGRESS (Andy: *"if "one-shot-script-apps" (node:run:true) actually publish what they're doing,
  like publishdata should"*): each step is published as `spirit.processJob.progress(done, 5, text)`, in order, the words the app
  detail's task row shows while it runs: the hold of testicle, the asks, the test state, the lab measurements, and, on a publish, the commit and
  push. A look publishes the first four. Started by hand, with no job, a progress the node refuses never stops a step.
- With `--only packets` or `--out` it stops there: exit 0, its job saying `written to <out>`, nothing committed, nothing posted.
- **4, otherwise**: zero posts is published too, and said on its job; of `platform/<platform>/` only the files it wrote are committed, never a tool of his in that folder (`git commit --only`,
  so what he had staged stays staged and uncommitted), message `publish: <platform> at <commit> (platform/<platform>/,
  the standing grant of goal/G4.33)`; pushed through pushorigin; nothing posted to Desk (goal/G43.22: Andy, *"publishdata
  summary is no longer needed, i only check on github."*); exit 0.
- A run that fails ends its job failed, with the reason (goal/G49.40; Andy on ubuntu, a failed run: *"two brief status flashes,
  nothing"*, the commit left unpushed): its job is told as processJob's `fail(e)`, status `failed` and `data.error` holding the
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

## Box v104: the platform's folder, and always pushed

- It publishes to `platform/<platform>/` in the repository (box v105), the platform this machine is: `windows`, `wsl` (Linux under WSL) or `ubuntu`, never
  a folder named after the agent (Andy: *"make sure publisData simply writes to folders identifying the platform, NOT the
  agent"*); its commit message names that folder.
- Always and reliably pushed (Andy: *"make sure it works, commits and pushes always and reliably so."*): another clone
  pushes a commit of its own to the origin meanwhile; published again, it exits 0, and the origin holds its new commit on
  top of the other clone's.
- Not even when another machine published its platform's line meanwhile (goal/G47.1, Andy, Q36: *"sure"*, to "fix
  publishdata to write the platform list after rebasing"; andy-wsl's publish clashed in platform/README.md after
  andy-ubuntu's): the clone's base lists only the other platform, and the origin has moved on to a third platform's
  folder and its line; published, it exits 0, and the origin's platform/README.md lists every platform folder the origin
  holds.
- The member figure goes to the clone it publishes (goal/G49.40, box v6: *"publishdata writes the measured idle cost of a
  member into spirit/limits as a figure, committed with its run"*; a run handed this test's scratch clone once wrote it into the
  real tree it ran from): the scratch clone holds the tree's limits file; after a whole run the real tree's file is byte for byte
  as it was, the clone's holds this platform's figure (a stream's cost for each of a seat's streams), and the commit carries it.
  If a run changed the real file, the test puts it back after.
- To master, whatever branch its clone is on (goal/G49.40; Andy: *"publishdata must push to master"*): the scratch clone on a
  branch `side`, a whole run exits 0, the origin's master then holds its `publish:` commit, the origin holds no `side`
  branch, and the clone is still on `side` when the run ends; the last two judge only a run that published. The test puts the clone back on master after.

## Box v170: the platform's README, and platform/README.md (goal/G47.1)

The box, in Andy's words, judged on what a run writes:

- `platform/<name>/README.md`, in this order: the title `# Info and Measurements on <platform-name>`; the paragraph
  `Measurements were taken on **<Weekday>, <Month> <day-number-in-month>, <four-digit-year>** for repository commit **<commit-id>**`
  (the run's day, the commit of the tree it runs from); `## The Machine the Measurements come from` with six bullets,
  `- **<label>**: <value>`, each from node.js's system info: OS/Platform, OS Version, Node.js Version, Total RAM (MB or GB,
  within 5% of `os.totalmem()`), CPU (its model and its number of cores), Architecture (`os.arch()`).
- `## Summary`, in this order (goal/G49.40, box v6): *"A SpiritOS relay given 512 MB of RAM serves at least <busy> members with
  every stream full, and up to <idle> idle ones."* (by the relay's own rule: the busy count more than 0 and no more than 512 MB
  holds of a seat's `SEAT_STREAMS` full backlogs alone, the idle count above it); *"A SpiritOS node at rest uses <MB> MB of RAM."*; *"A call to a node on its own machine answers in
  <ms> ms, the slowest in <ms> ms."* (the median no more than the slowest); *"A card request through a relay takes <ms> ms,
  the slowest <ms> ms; sealing and signing take <ms> ms of it."* (the sealing and signing more than 0 and no more than the
  median); then the outstanding issues and, when any, the leading module and the leading suite (a test file, or a runner of
  `spirit/testicle/run/`): seven bullets, five with nothing red. The two throughput runs' bullet went with box v16; its 120/720
  rounds stand in the Summary as a table (Andy: "reports in table format?", then "go!"), judged in agentReadme's own test.
- No raw numbers: no json it writes holds a list of 100 numbers or more.
- `## Details`, after Summary, its bullets links to documents beside the README: the first `testState.md`, then a document
  of the general tests (each general suite, the number of production files it judges, its green and red counts), and below
  it a document of the own suites (each production script with its own suite, its green and red counts).
- `generalTests.md` gives each general test (goal/G49.40; Andy: "reach: how many script files tested - slowest, fastest,
  average. - reds, greens, ratio", "ratio expressed as probability of failure"), as a table (Andy: "reports in table format?",
  then "go!"): the header `test | reach | slowest | fastest | average | green | red | probability of failure`, a row a general
  test found by its test cell: reach, the scripts it tested; slowest, fastest and average, its run per script from the ms
  testicle keeps on each script's suite row, in seconds as shown (one decimal, a whole number from 10 s), judged on suites with
  at least one timed script (at least one must be there); green and red; and the probability of failure, reds over reds and
  greens, as a fraction or a percentage, to its shown precision. Names and which suites are listed are not judged here.
- `testState.md` holds the reds and no table of the suites (Andy: "the only table in the whole publishdata is completely and
  utterly useless", then "go!").
- Reds and greens marked with glyphs (Andy: "i like red and green marked with glyphs, because those draw the eye to the faults",
  then "go"): a general test's row with reds starts with ❌ and shows its red count as `❌ <n>`, a row with none starts with ✅;
  every line of testState.md's red list starts with ❌. Judged on the run's own data, at least one listed general test with reds and
  one without.
- `testState.md` starts with the ten scripts with the most severe reds (fewer when fewer have reds), the most severe first,
  no script twice, none left out that has a more severe red than one listed; each line the script, its most severe red
  (severity, test and suite) and its count of reds. Judged against the reds its `testState.json` holds.
- A publish commits `platform/README.md` beside its folder, and nothing else outside it: its title *"Measurements exists for
  the following platforms"*, then one bullet per platform folder, `- [<name>](<name>/README.md)`, and nothing else. The
  test plants another platform's folder, published before, and both are listed.
- Every run is handed its measurement (`PD_MEASURED`, the stub below): `measure.js` has its own suite on the lab, and its lab
  run alone took past the long limit on WSL; what publishdata writes of the figures is judged, and each run stays within the
  slow limit; the scratch clone's setup makes a bare origin and two clones with git, so it has the slow limit.

## Cognitive reds apart (goal/G49.65)

Andy, box v54: *"publishdata is clear about the difference."* The planted database holds three failed rows of a cognitive suite
(`.../cognitive/job/<name>.json`). `testState.json`'s tests, green, red and reds leave cognitive rows out and `cognitive` lists
the failed ones; `testState.md` lists them under `## Cognitive`, each line marked 🔵, and not under `## Red`; the README's count
of outstanding issues leaves them out.

## Called inside the test (goal/G49.75)

Andy, 2026-12-23, on the question *"May I rewrite the publishdata job's suite like the classifier's: the job called inside the test on the provided node, no process started, no check weakened?"*: *"go for it"*.
The script exports `main(argv, opts)`, which runs one publish and answers its exit code; started by the node, it runs as before.
`opts` may hand it its `cwd`, `env`, `runRoot` (the planted tree: testicle's database, `times.json`, `mode.json`, the node's
identity), `requireScript` (the testicle branch, the measurement and the app server's job and leave come through it), `callOutcome`,
`pause` (between busy asks), `exit` and `printErr`. Every timer, listener and temp folder a call made is
gone when it ends. The suite starts no process: its stand-ins log every ask, progress and job end as the old stub did, the stall
runs on the real clock with no stand-in clock (Andy, 2026-12-24, goal/G49.75: "GET RID OF ALL THE SHIT THAT PROPOSES TO HIDE FUCKING TIMING FAILURE"): the run whose measuring never answers waits out a stall limit of 0.3 s, and the debug run is silent a real 0.2 s, under its stall limit of 0.4 s, and finishes, the run's stdout and stderr are what the call wrote to them, a worker thread holds
the database locked for 300 ms, and one starts the launcher with --pipe. For a measuring that throws in a timer or rejects
unhandled, the suite takes its own crash listeners off for the call, so only publishdata's catches it. The test's git runs
with every `GIT_*` variable removed, and sets its user only on a clone whose own `.git` it made (on ubuntu a run under a hook's
variables set it on Andy's real clone). The test state is judged against testicle's figures as they stood just
before the publish or as they stand now, since the node's testicle may write between the two; a testState.md line's script is the
one it names first, in backticks.

## It pauses testicle while it measures (goal/G49.40)

Andy: *"is it possible that publishdata can check if testicle is running, and if testicle is running, shut it down for the
duration??? (free all lab nodes?)"*, and *"go"* to cw's way: publishdata sets testicle to interactive, remembering how it was,
waits for the run in progress to end, measures on the free lab, and sets testicle back as it was, also when the run fails.
Judged on looks (`--only packets --out`), which measure as a whole run does. The stub's testicle answers as each case plants it:
`PD_INTERACTIVE=true` found interactive, else auto; `PD_BUSY_N` the number of busy asks that answer true first, a run in progress;
`PD_MEASURE_FAIL` makes the measuring fail. Its `preferences` sets the mode and answers it; every ask and the measuring are logged
in one order.

- Found in auto with nothing running, it asks testicle to go interactive before it measures.
- Found in auto, it sets testicle back to auto after it has measured, its last mode set.
- With a run in progress, between the pause and the measuring testicle answered busy, then not busy last: it waited.
- With a run in progress, its job says it waits for testicle (a progress text naming testicle and the wait), after the pause
  and before the measuring (Andy: *"publishdata is telling me nothing, no: waiting for testicle run to end or anything"*).
- A run whose measuring fails still sets testicle back to auto after the measuring.

Not asserted: that testicle has let its lab node go before the measuring. The stub has no lab, and the lab's locks are no cheap thing
to watch from here; testicle lets its node go once nothing is left to run, which the busy check stands for. The timed asks are now
at least 3 busy asks, and its asks are busy and preferences only.

## The job shows which round runs (goal/G49.40)

Andy: *"the USER wants to see which test-round is running with how many iterations... I don't want a message per second, put
informative updates that tell me where publishdata is at.."*. measure tells its steps through its `say`; with `PD_TELL` the stub's
measurement replays the real sequence for the default divisor 4 (a lab node at rest, the lab relay, six lab nodes, the seven rounds
at 180 requests a sender, then what a member costs), and what reaches the job is judged on a look:

- the job's progress names each of the seven rounds, in order: 1, 2 and 3 pairs, then 3, 4, 5 and 6 nodes, each with its 180
  requests a sender;
- it names the member cost;
- the rounds come under step 3 of 4, measuring;
- a run publishes at most 40 progress updates, never one a second.

The words around the pairs, the nodes and the requests a sender are not judged.

## Run reaches it (goal/G49.65)

Andy pressed Run and got *"the app server is not running"*. The node starts a cgi app through the launcher (`spirit/server/script.js
--app <script> ... --pipe <pipe>`), which requires the script: started so, publishdata's server must stay up and answer on its pipe.
No run is asked of it, so nothing is measured, committed or pushed.

## Testicle writes while it reads (goal/G49.65)

A real run reported *"testState not written: database is locked"* and went on without the test pages. With the database held in a
write for four seconds, a look still writes `testState.json`.

## goal/G49.65, Q3: the front page speaks of cognitive gaps

Andy: *"absolutely, i think that giving our cognitive concepts some air time shift the perception of of SpiritOS correctly."*
The README of a platform says a sentence about cognitive gaps.

A run that gives up, as one whose measuring never answers, sets testicle back to auto if it found it so.

## goal/G49.65: the cognitive gaps in testState.md are a table

Andy: *"this could be a pretty table titled what every row repeats, explained, with rows: blue-dot, file, highest confidence,
highest severity."* The highest confidence and severity of a file are over the gaps of the root `cognitive` in its
`test/script.json`. testState.json is unchanged.

Andy: *"PLEASE keep the numbers to two decimal places"* and the large integer, the time in milliseconds, is *"exctremely useless
information"*: testState.md shows neither, in its red list too. testState.json is unchanged.

Andy: *"if you make the date human readable, no time, that would be allowed in the table."* A date column is allowed, not
required. Then: *"the current for will suffice"*: spirit/time's present forms serve, a time of day in them or not.

## goal/G49.65: three tables, one formatting

Andy: *"sort the cognitive table newest first"*; *"the red table on top and at the bottom, use the same formatting concept,
those two tables sorted by severity, where the bottom one does NOT repeas the 10 most severe ones."* The reading, agreed with
claude-windows: the top table has one row per file, the ten files with the most severe reds,
`❌ | file | reds | highest severity | worst check (suite and title) | checked`; the one under `## Red` has one row per red,
`❌ | file | severity | red (suite and title) | checked`, every red but the ten shown on top, so none drops off the page. testState.json is
unchanged.

- Lab nodes and testicle.db (Andy, goal/G49.60: *"testicle has to make sure that publishdata and the test processes do not compete for lab nodes"*; goal/G49.75: *"it's ALSO about "integrity-of-testicle.db" during a publishing run"*; box v40): testicle pauses by itself while the publishdata job runs, read from that job's row, and stops a suite running when the job starts; a publishdata that dies leaves no hold. publishdata holds nothing itself: in its first step it cancels testicle's run, sets interactive true and waits until testicle answers not busy, and puts the mode back after its last read of testicle's database, or on any way out. Its preferences asks carry interactive alone.

## The saved times (goal/G49.70)

The cgi calls `times/script.js` `write({ms, steps})` at the end of a finished full run only (box: *"written at the end of a finished run only; a failed or cancelled run writes nothing"*; cw: a `--only packets` run writes nothing). The planted tree gets a copy of the times module, and the file is judged in that tree: `spirit/state/job/publishdata/times.json` under it, so the cgi must reach its times module and its state folder from its own place in the tree, not through the real checkout.

- The failed runs and the `--only packets` run left no `times.json`.
- The finished full run wrote one: `ms` a positive number, `steps` five numbers, one for each step of the job.

## It does not start while classifications are owed (goal/G49.75)

Andy: *"publish data run buttons and tiles should not be visible while classification is owed"*, *"Can a problem be solved by removing code rather than adding MORE shitty code"*. The wait for the classifier of goal/G49.70 is gone: with scripts owed a classification, publishdata ends failed at once, its error saying how many, and measures nothing. The stub plants `PD_OWED` scripts owed in testicle's database.

- With three owed, the run ends failed, its error saying 3 scripts are still owed a class, and nothing is measured; it never holds testicle and never sets its mode.
- Found interactive with none owed, it sets testicle interactive before it measures and back after; its last mode set is interactive again.
- It reads the mode once, before any set.
- Found in auto, it holds testicle as well and puts it back to auto after it has measured.


## Its eta (goal/G49.70)

Box v48: publishdata tells its eta at every step, as the fourth argument of the progress it gives processJob: `times/script.js` `read(5, done, into)` from the saved `times.json`; no file, or another number of steps: no eta. The stub logs the fourth argument. The tests plant the file in the planted tree and take it away again; they come last in the file, after the whole run has written its own.

- No times.json: no progress carries an eta; a times.json of four steps: none either.
- A times.json of five steps: every progress carries a number, the eta of step k at most the saved times from step k on and no more than a minute under it (the time gone in the step), the etas never rising along the run, the first near the sum of all five.

## It stays live while it waits (goal/G49.70)

Andy, on a publish data run: *"the monitor row in the status time keeps disappearing"*, *"it's like the cgi job that isn't connected continuously"*, then *"if the row in the status time is live while the job is live, i could rely on that"*. The first step used to say one line and then nothing for minutes. Now, while it waits for the classification, the job speaks again as a progress of step 1 at every fall of the number owed, saying the number. With three scripts owed and one settled every 1.5 s, at least three progress of step 1 are told, and their words differ. The keep-alive (a job that waits speaks at least every 10 seconds; cw's rule had 30, which a test within a long test's 30 s could never show, goal/G49.70): with nothing ever classified and the stall limit at 25 s, the stub stamps each progress, at least three of step 1 are told and none is further than 12 seconds from the one before.

## The mode survives a Cancel (goal/G49.70, box v47)

Cancel kills the process and its whole tree, so its undo never runs. Before it first changes testicle's mode, publishdata writes `spirit/state/job/publishdata/mode.json`, `{"interactive": <the mode as read>}`, and it deletes the file once it put the mode back itself, in every end it still controls (done, failed, the classification that never falls). Testicle's server restores from the file when the job ends cancelled, stopped or failed with the file still there (its own test, in the engine's). The stand-in testicle logs the file's content at each set of the mode: the first set already sees the mode as found (true found interactive, false found auto), no set sees another content, and after the run the file is gone. The file's name and content are cw's definition; Andy's word on them is asked.

## A killed run leaves no hold (goal/G49.75, box v40)

Testicle's pause follows the publishdata job's row: a run killed by Cancel ends its job, and testicle runs again by itself. No ask of publishdata holds or frees anything.

- With a run in progress, publishdata cancels it instead of waiting for it (goal/G49.70, Andy: *"you don't cancel the testing run?????"*; the order is the one of Run All: cancel what runs, then go on). Its first step asks testicle `run.all.cancel`, then sets `preferences` interactive true, and only then measures. The stand-in testicle answers `run.all.cancel` with cancelled false and logs the ask.

A node whose public key is not the one in spirit/repo/owner.json on origin master publishes its platform's data all the same: it commits and pushes its platform files, and files no script record (Andy, goal/G49.70, 2026-12-17: *"i NEVER said: non-repo-owner nodes cannot publish"*, publishing data *"is NOT the same as committing script.json files in the run://spirit tree"*). The red swaps the identity for another key and finds on origin master a new commit holding only platform files, and the job saying the script records were not filed.
