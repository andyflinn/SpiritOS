# spirit/app/testicle/engine/script.js: its own test

testicle's engine (goal/G47.1, the server cycle; out of the server since goal/G49.36, box v11: "the engine work in that server, the
queue, the runner and the database, moves out to engine/script.js"): it keeps the tables of testicle.db in sync with run:// by itself.
It runs only inside testicle's server, so its test, `./script.js`, judges it through the verbs that server serves for it: one verb per action on its script,
suite and testicle tables (goal/G49.50: script.get, script.set, suite.search, suite.set, testicle.search, testicle.result,
testicle.rename, script.hold), and run, busy and preferences. The tables' columns are goal/G45.1's box.

## How its test judges: three fakes, no real runs (goal/G49.41)

Andy: *"why the fuck can it not be done with 3 scripts?? a browser one a node one and \"none\" one??????"*, *"testing testicle is
not about using fucking real tests. use 3 tests that are flaky and see how testicle manages the fucking results"*, *"you can have
one test flaking in a timeout of 1 second"*, *"i do expect every behaviour to be verified in permutations, but thorough means. the
permutations are deliberate, conscious choices"*. The test judges testicle's bookkeeping only; its UI elements are judged on a
fake stream in their own tests, and its production scripts by every general test on a real node.

- **The provided node, testicle on in debug mode** (box v143; goal/G49.70, Andy: *"a suite may start stop the common node. a suite also may fucking cleanup after itself"*). The suite stops the node its runner provides and plants its tree through `spirit/testicle/planter/script.js`: every file it writes, changes or removes in that tree, the node's `spirit/state/app/testicle/` and publishdata's cgi script among them, is kept by the planter, and at its end the suite stops the node, the planter puts every file back, and the node starts again, so the next suite finds it as it was. Since goal/G49.41 (cw, 3c10aa123, ab2cbd8a0, 624e5edbb) debug mode runs
  nothing real: the classifier and the general tests are stand-ins the test plants under the git-ignored `temp/` of `spirit/app/testicle/`, at their own
  paths (`temp/spirit/testicle/scriptClassify/script.js`, `temp/spirit/test/script-sibling-{general,node,browser}.js`); no node and
  Chrome are handed; a run's limit is 10 s (cw, d20aa40a4), above a test's own 1 s.
- **Debug mode is the lab tree's** (goal/G49.75, Andy: *"assert this, and fix it"*, on suites booting a full testicle): testicle is in debug mode exactly when its tree is a lab node (labNodes' `NESTED`), and there is no other switch; no suite plants it, so no suite can boot a full testicle. Judged: the provided node, nothing about debug planted, holds rows for the fakes folder alone, none for the engine.
- **Debug mode sees only the fakes folder** (goal/G49.75, Andy: *"ALL MOTHERUCKING TESTS/SUITES used to test testicle, must be fucking fakes, designed to return red/green FAST"*): its scope is testicle's git-ignored `temp/` folder, not testicle's whole folder, so a debug start scans and writes rows for the stand-ins and fakes alone, and no real script of the tree, testicle's own among them, gets a row, a class or a run. Every plant of this suite, the cognitive stand-in job app `temp/zzjob/` among them, lives in that folder.
- **The three fakes:** `temp/spirit/script.js` (none: neither browser nor node only; the module the general stand-ins stand
  beside, so all three are in their reach), `temp/spirit/browser/script.js`, `temp/spirit/node/script.js`, each with its own fake
  test. The fake classifier classifies them browser only, node only and neither.
- **What a fake reports** it reads as it starts from one control file outside the tree: its tests green, red, slow, hanging or
  throwing; a crash before any report, or a throw at its top level; a process, a folder in the run folder or its temp folder left
  behind; a script it cannot classify, or what its load pulled in; a general test slow on one script. The whole-tree runners'
  stand-ins (`temp/spirit/testicle/run/{none,node,browser}/script.js`) are planted only for their checks. Each logs its start, what it was handed and its
  end to `runlog.txt` beside it. A fake is written once and never changed.

Judged now, each by the permutation named: interactive the default, and the start classifying and running nothing else; the three
classes; the suites each script gets (the -node test only where it runs on the node, the -browser test only in a page); a change
shown one second later, its row's bytes new and its suites flagged; auto set by the verb, every owed suite run until testicle
rests; the -general test run once, handed all three, -node and -browser handed only theirs; general tests before own tests; each
result on its row, a general test's under each script handed; a suite row red or green and no longer owed; a suite's time on its
row; the tree's own general tests never run in debug mode; a flip, the red row retired and a new green one current; a top red's
own test first after a change (box v128), and among greens the quicker first; a hang red at its test's 1 s and testicle resting
again; a crash erasing nothing; a completed run erasing a title it no longer reports; a process left behind red and ended; a
script not classifyable red, its own test not run; the search (reds only, one script and suite, a bad result refused), script get
and "no such file"; the hold (refusals, ask, hold, release, expiry); a deleted file's rows deleted one second later; the index and
the testHash column; client mode refused.

goal/G49.70, vendored files (Andy: *"isn't that part of ever classifier cycle? update changed and new files AND kill rows that
have now file to be tested???"*): a vendored file is never taken in as a script, at start or after, and testicle drops a vendored
file's rows when it picks its next job, not only at its start. Judged with a row of a name under the vendored markdown-it folder
written into the database from outside: while testicle runs, it is gone at the next pick and the classifier is never handed it;
written while testicle is stopped, none of it is left once testicle is idle after its start, nor after its next job.

goal/G49.70, its temp folders: the known times and limits a timed run is handed live in one temp folder testicle makes once, each run
its own two files there, taken away when the run ends; before, a new folder per run left one owner row each for as long as
testicle lived (965 on cw's node), and every first temp folder of any process read them all (1.4 s). Judged: after two timed
runs or more, the scratch node's owner rows hold one for the times folder.

goal/G49.75, a script's requires: testicle no longer adds to a script's requires what its own test loaded; they are what the classifier files, from what the script's code names. Judged: none's own test, set to load spirit/tempFolder, runs, and none lists no tempFolder after it.

goal/G49.65 (box v43), judged with a stand-in cognitive job app planted under `spirit/app/testicle/zzjob/`: a suite that is a `.json` directly in a `cognitive/job` folder is cognitive (left out of the red verb and the count; a `test` folder under `cognitive/job` is not); `testicle.search` with `due`, a suite and a test title answers the scripts with no current row of them, never judged ones included, and a judged one again once its script changes; such a change never starts the job, in auto or interactive: a cognitive job runs only when asked (Andy, goal/G49.75: *"identifyGaps must never run automatically since it may affect the users "wallet""*). `due` answers a script deeper under a test folder (a rule module) and never a file directly in one.

Judged since Andy's answer to Q3 (*"do it smartly, effectively, and I'll give that test it's 3 minutes, but NOT a fucking half
hour"*), each one permutation: a press stopping the running general test, the pressed run starting once its process is gone; the
stopped run re-assembled, handed only what had not reported, in interactive too (set at once, so the flags alone would not
run it); a slow run (Andy: *"the five seconds was a concept, not a fucking
constant"*: 2 s) left whole by a change to a script holding no red, and jumped by a press, its results untouched and run again
after; a red reached by a false answer with no reason, a hang with the reason hung, a crash with the reason crashed; a test that
throws red under its own title, its suite crashed; a throw at the top level crashed, the process it started ended; a folder left in
the run folder and a temp folder left behind, each red at 0.7, the clean script green on both; the browser fake cleaned up after as
the node one; the classifier changed, every fake classified again, the one that had failed green now; the classifier's dependency
row, and a change to the file depended on re-running the dependent's own test; the whole-tree runs (each runner once, none, node,
browser, with nothing handed; a red under another script; its erase once the tree is fixed); every variation of the test search
answering all its matching rows; testicle.suite success setting the row at once, and a test row alone never; a -browser result for a
node-only script refused; testicle.title's refusals (no row, the same title, not once a literal, a suite with edits of its own: a
rename that went through would push from the scratch tree); testicle turned off and on, its suite and script tables following the
tree; a result for a removed file refused.

Found while judging (an engine fault, left to cw): a pressed run that ends before it says anything is never judged. A press does not
flag the suite row, and the run's end returns early on a row not flagged, so the row keeps its outcome and reason from before, green
too. The crash checks use a flagged run.

Gone with debug mode's stand-ins, being real tools' work: the handed node and Chrome, the classifier compiling first, a general
test killed at its minute, the lab cleaned before a run.

## Requirements

The box, in Andy's words where he gave them:

- One job at a time, a suite or a classification (goal/G49.75, Andy, 2026-12-22: *"YOU FUCKKING ASSERT NOW THAT ONLY ONE FUCKING TEST OR CLASSIFICATION RUNS AT ONCE"*): two suites pressed together, each taking 500 ms, run one after the other; neither starts while the other runs.
- A classification run is held like every run, by the engine itself, not only by the limits module's numbers (goal/G49.75, Andy, 2026-12-22: *"I SAID: ASSERT MAXIMUM 5 SECONDS TO FIRST RESULT!!!"*, *"WHEN I SAY ASSERT, I MEAN ASSERT"*): a classifier silent past the first-result limit is killed within it; one that classifies three scripts 4 s apart, 12 s in all, past debug's 10 s, runs to its end, each result giving it the next limit.
- *"The server mounts beside the face (testicle.json: node.mount true); testicle.db sits in testicle's state folder"*:
  `node.mount` true, `mount` naming `testicle.js` beside `element.js`; `spirit/state/app/testicle/data/testicle.db`.
- *"The testicle server will serve one first verb, "busy": it returns true if it is doing any work, false if it is
  idle."*: the node lists `testicle.busy`; idle it answers false; asked over and over in the second after a general
  test changes, it answers true at least once; once that work is done, false again.
- *"A product file or a suite that has not changed has no row in the database yet: nothing is read at start."*
- *"on any change of a product file it makes sure that file has its row, and a suite row for every suite that concerns
  it"*. A `file` row: `name` (the path in run://), `hash`, `deleted` false, `changed` a numeric UTC timestamp. A `suite`
  row: `file`, `suite`, `test` flagged, `hash` the suite file's own, `deleted` false, `outcome` empty (nothing runs a
  suite this cycle), `changed`.
- *"The suites that concern a file: its own test/<name>.js, and the general tests that would include that production
  file if they were run without a file argument"*, taken from `testModule.js` run as its own process with no file.
- *"When a suite or a product file is changed or added, the server adjusts the two tables file and suite by itself"*: a
  changed file gets its new hash and `changed`; a changed or added suite its new hash on its rows, flagged `test`, and a
  row for each file it concerns, that file's own row with it; a changed general test a row for every file it judges.
- *"A removed file's row is marked deleted"*, its suite rows with it.
- *"Any change in files is reflected in the database 1 second after it occurs; the tests ensure it"*: every check reads
  the tables exactly one second after the change.

- **testicle.script.get** (goal/G47.1, the verbs cycle; named file.get until the rename), its argument the script row's key, `name`: a file that is no
  production script, a `.md` or a script in a test folder, answers the error *"not a production script"*; a production
  script not on disc *"no such file"*; a production script with no rows gets its file row and a suite row for every
  suite that concerns it, flagged needs testing, *"with the same code the server uses when it discovers a file change"*,
  and the answer is that file row; a file with rows answers its row as it stands.
- **testicle.suite.search** {script, text}: *"A standard table search response"*, `{items: [{key, label}], more}`, each
  label the row; *"The file row owns its suite rows ... So suite.search takes the production file and answers that file's
  suite rows only, each suite once, with its filename and its status; the words narrow among them"*: with no words the
  file's suites exactly; every suite a file whose final folder is `test`; each with its status, needs running; words
  narrow them; another file's search answers none of the first's. Given no script, *"suite.search given no script
  answers that list"*, every suite, each once: the suites of every script, none twice, and a suite of two scripts once.
- **The queue** (goal/G47.1): *"The flags are the queue ... nothing is queued twice"*, *"One runner: one suite process at a
  time, never two. It starts 1 second after the last file change event; a new event pushes the start back"*, *"General tests
  first"*, both hashes on every result taken at the run's start, a change mid-run not killing the job and the suite coming
  round again, *"A job that runs past 2 minutes is killed"*, the 🏃‍♂️'s testicle.run to the head of the queue, and rows
  flagged at start run 1 s after the server starts. These are auto's (goal/G47.1, box v79, 2: *"auto: the default mode until
  now: the server auto-processes everything"*): the scratch node's preferences.json says interactive false, so the runner
  picks flagged suites by itself. Planted suites log their start and end to runlog.txt in the scratch
  root: nu and xi run by themselves, not before 1 s after the second change, never overlapping, nu once; nu.js's general
  results all before nu's own start; nu's row holds its script's and suite's hashes; pi changed mid-run keeps its start
  hash, ends, and runs again after; tau asked by testicle.run starts before omicron's own suite and beside no other run;
  upsilon flagged, the node restarted, runs by itself; rho killed past 2 minutes, its first test failed, its suite still
  red; sigma, hung before any test, still red.
- **A suite's status**, the server's alone, from its own table (goal/G47.1): *"needs running"* when it never ran (zeta's own
  suite), *"green"* when every test of it passed (mu's general suite, after its run), *"still red"* when it ran with a failed
  test for the script (kappa's own suite, after its run), and *"needs running"* again once the script changed (mu.js
  changed). Andy: *"the suites have NO business changing the "needs running" flag on the suite rows!"*

- **The rename** (goal/G47.1, the cycle "the test table renamed testicle"): *"The testicle test table is renamed
  \"testicle\": the table in testicle.db, its index, and the branch data.js keeps it under. The stream carries it as the
  table testicle."*; *"test.set becomes testicle.set, test.search becomes testicle.search, their json files with them;
  red stays red."* After start testicle.db holds the table testicle and its index on it. The node lists testicle.set and
  testicle.search. Every check above calls the new names.
- **A test's history** (goal/G47.1, the cycle "the testicle search"; the old ruling amended, Andy: *"test.search will return
  only current test rows by default, unless a valid test-Title is supplied, in which case all rows will be show that
  match: \"script, suite AND title\""*): theta's first question, set passing, failing and passing, answers its three rows,
  one current, newest first, none of another test; without a title, its current row alone.
- **run** (goal/G47.1, the cycle "run a suite from the script tab"): *"A new testicle verb, run {script, suite,
  testicle}"*, *"For this cycle the server answers run at once"*, *"testicle given: the suite runs up to that test ... testicle
  missing ... the whole suite"*, *"A general test is started with the script as its argument; a script's own test with
  none"*. The scratch tree plants kappa (its own test waits three seconds, then passes one, fails one, and checks it was
  started with no argument), lambda (three tests) and mu (a -child- general test checking it was given mu.js). The node
  lists run; run of kappa answers within 2.5 s with none of its rows yet; then all four rows come, with their results;
  run of lambda given its second test makes rows for the first and second, none for the third; run of mu makes mu's row,
  passing.
  The branch and the stream are judged in the face test; the reporter's call in its own test (`spirit/testicle/testReport/test/script.js`).
  - *"test.search will only return \"current\" test rows for the script/suite combination supplied ... no script in the
    search query searches tests for any script; the same for suite"*: `{items, more}`, the current rows only, one per
    test; with no script, that suite's for any script; with no suite, that script's in any suite; with neither, all.
    *"Most severe first applies to all test searches."*, since *"Every test search answers its failed tests first, then by
    severity"*: theta's two failed tests, 0.9 then 0.3, before its passed one. *"Red, green, the script and the suite go
    to the server with the words, so the server narrows before it cuts an answer"*: result red answers the failed alone,
    green the passed alone, any other result is refused; No `from`: an answer never comes in parts (Andy: no paging; goal/G47.1,
    Q17), and one with `from` is refused. Cut, the answer with neither holds the failed first.
  - *"The verb red is testicle.red"*, *"search all failed, current tests, most severe first"*: every failed current test,
    no other, most severe first.
  - The search fix (goal/G47.1, the box: *"Every test search answers its failed tests first, then by severity. Red,
    green, the script and the suite go to the server with the words, so the server narrows before it cuts an answer"*;
    the field `result`, `red` or `green`, left out for both): theta's three in the order failed 0.9, failed 0.3, passed
    0.6. 40 passing tests of gamma at 1 and theta's quiet pass (quokka) and quiet failure (wombat) at 0 are set: with
    nothing chosen the answer is cut, no pass comes before a failure, and the quiet failure comes before the passes;
    `result: red` answers failures only, `green` passes only, left out both; theta, or theta's suite, with `green` finds
    the quiet pass; "quokka" finds it; "quokka" with `red` does not; "wombat" with `red` finds the quiet failure.
  - Every variation of every search (Andy: *"every variation of search returns ALL matching records, or AT LEAST
    abucket full!! FOR ALL SEARCHES"*): testicle.search with nothing, a script, a suite, both, result red or green, and
    typed words, alone and together; testicle.red; suite.search with and without a script and words; the runner idle.
    A row matches when it is current, of the script, suite and result asked, and each word is in its title, script or
    suite, in any case. Not cut, the answer holds every matching row; cut, it is full (the room of one answer cannot hold
    one more of its rows) and holds matching rows first, never a row outside the script, suite or result.
- **The preferences** (goal/G47.1, box v79, 2 and 4): kept in `spirit/state/app/testicle/data/preferences.json`; the one
  preference *"testicle.preferences.interactive (true by default)"*, a missing or unreadable file the default. The verb
  preferences: `{}` answers them all; `{interactive: <bool>}` sets it, writes the file, streams `{testicle: {preferences}}`
  and answers them all; an unknown name or a value of the wrong type is refused. *"interactive: all actions and runs are
  controlled by the user through the UI or through api calls"*: the runner runs only what testicle.run puts at the head of
  the queue, the flagged suites wait; *"auto"*: it runs every flagged suite by itself, and set to auto the waiting ones run.
  Set to auto, testicle starts at once, as a press does, not after the quiet second meant for file changes (goal/G49.75).
  *"the server will flag changed suites AND scripts always, in both modes."*
- **Three fields on the script table** (goal/G47.1, box v79, 3): reClassify, browserOnly and nodeOnly, booleans, served
  on every script row. *"a script seen for the first time starts with reClassify true"*, browserOnly and nodeOnly false;
  *"when the server (always) processes file changes, and the hash of the
  script changes, \"reClassify\" must be set to \"true\""*. Only classification sets it false (below).
- **Classification** (goal/G47.1, box v94, 1; the classifier's own contract: `spirit/testicle/scriptClassify/script.md`):
  - the verb `script.classify {script, browserOnly, nodeOnly}` sets the script row's two flags and clears its reClassify,
    unless a classifying run under way started on other bytes of it; both flags true is refused (bad-request), a name that
    is no script (not a .js, outside run://, or ignored) answers "not a production script", a script with no row "no such file"; a
    script in a test folder with a row of its own (a tool of the test system with a test of its own) is classified like
    any; it answers the row.
  - *"continues classifying until all scripts are classified before moving to actual testing"*, *"interactive or not
    (auto)"*: while any script row has reClassify set, the runner's next job is `spirit/testicle/scriptClassify/script.js`, handed
    every such script, and no other suite starts, a pressed one included.
  - *"That row prevents it from being tested in any other way"*: no suite, pressed or flagged, starts for a script whose
    current `classifyable` row is red.
  - a classifying run ended: each script of it unchanged since it started has its reClassify cleared; one it reported
    nothing for is failed `classifyable` at 0.8; one changed meanwhile keeps reClassify, and *"another classifying run will
    start"*.
  - Andy: *"scriptClassify NEVER runs as a normal, general TEST."*, *"ANYTIME A FUCKING FILE IS CHANGED, NO MORE TEST
    ACTIVITY TAKES PLACE, any suite running is waited for, and then AND THE FUCKING scriptClassify runs on ALL
    unclassified scripts IMMEDIATELY."*, *"THIS FUCKING HAPPENS ANDY-FUCKING-TIME a script or the Classifier changes."*:
    the runner never runs the classifier as a suite; in interactive mode as in auto, a change owes a class and the runner
    takes the classifier next, after the suite running. The one exception is a publishdata job (Andy, 2026-12-22: *"THERE
    MUST be an exeption to the classify-immediately rule, while puglishdata is running, since publishdata requires that
    NOTHING moves in the testicle database while it runs."*): while one runs, a change owes its class and the classifier
    waits; once the job has ended it runs first (*Publishdata and the suite and classify runs never cross*, below). Its row in the script tab stays (Andy: *"I LIKE SEING THAT TEST
    FUCKING LISTED IN THE SCRIPT TAG AND SEEING IT GREEN"*): made or given the classifier's bytes when a result of it
    comes, judged green or still red from it; a `run` of it for a script (its 🏃‍♂️) owes that script a class, and the
    runner classifies it next.
  - the classifier itself changed (its bytes not those its `classifyable` rows were judged with, their suiteHash, or not
    those its script-tab row holds), at a change or at start: every such script has reClassify set again and its row
    flagged with the bytes as they are, so no class and no red of an older classifier stands.
  - the runner says on its stderr when it starts classifying (with the mode), and while scripts are owed a class, each
    time it waits and why, a reason once until it changes; a failed write of a moment is said there too. No file keeps
    what it says: there is no testicle.err (goal/G47.1, Q16).
  - the changes of run:// are written in moments of at most 64 files (`WRITE_CHUNK`), the next moment at once while more
    wait, so a call is answered between moments: a node's first scan of a tree of 660 scripts held every call for 10 s
    and more, and a suite setting rows on its freshly wiped node ran out of its limit (cw, goal/G49.75).
- **What it is doing** (goal/G47.1, Andy: *"do that"*): every message carries `doing` beside `busy`: `classifying <n> of <m>` while a classifying run goes (n the scripts it has told the class of so far), `running <suite file> for <script>` while a suite runs, `` when no job runs; told again whenever it changes.
- **Which kind judges which script** (goal/G47.1, box v94, 2: *"node only scripts are tested by -general AND -node general
  tests. browser only scripts are tested by -general and -browser general tests. if a script is NOT browser only AND NOT
  node only, it will be tested by all 3 categories."*): the runner never starts a `-node` general test for a browser-only
  script, nor a `-browser` one for a node-only script, and no such row is shown (Andy: *"why do you display -sibling-node
  suites for elements? just so they disappear when touched?"*): the moment a script is classified (`script.classify`), its
  rows its class rules out are marked deleted and streamed, their test rows current no more; a write makes none for a
  script whose class rules it out; at start every classified script is swept once; the runner drops one it meets. The
  script's next change brings them back, and the class then standing decides again.
- **The tables never stale** (goal/G47.1, box v95, 5; it replaces the server cycle's *"nothing is read at start"*): *"the
  testicle server is non-intrinsic: it is NOT always on"*, *"the server MUST do everything it can to reflect the current
  state of the tree"*. At start every `.js` of the tree it watches, every script its script table holds and every suite its
  suite table holds is taken as changed, once, by the same write a change makes, before any job: a script or suite new or
  changed while it was down gets its rows, flagged (a script reClassify true); one gone is marked deleted. *"prune suites
  that no longer exist (mark as deleted, and not show them again), including all their test results"*: every current test
  row of a suite row deleted is current no more, so no search shows it. *"all these adjustments streamed"*: each row
  written is published, as a change's are.

- Every check of its own test holds the quick limit (goal/G49.75, Andy: *"i LIKE quick limits on tests, lack of performance should be viewed as a \"bug\""*, and on the 77 slower checks *"we make them go red, then address the causes"*). No check of testicle's behaviour carries a longer limit, so a slow check is red until its cause is gone; the two steps that boot a node (the provided node coming up again in debug mode, and its restart with a stand-in cognitive job app) carry the slow limit, as every suite's node step does, since a node takes longer than a second to boot on Windows and every later check needs it: a stand-in that waits milliseconds, a hang check whose stand-in has a low limit, a wait that ends on what testicle streams.

## What its test must try to break

- A row made at start, or for a file never changed; a row for a file that is no product script.
- A missing suite, or one too many, for a file; a general test's change not reaching every file it judges.
- A hash that does not move with the file; a removal left unmarked.
- A script.get that makes no rows, makes them unflagged, or answers anything but the file row; an error worded otherwise.
- A suite.search answering another file's rows, a suite twice, or a suite without its status.
- A second row on no flip, a flip without a new row or with its old row lost, a lower severity applied, a search
  answering an old row or another script's or suite's, a passed test before a failed one, an order other than most severe
  first among each, a result filter answering the other result, a search taking from, a red holding a passing test; a cut made before the result,
  the script, the suite or the words narrowed, so a quiet row beneath louder ones is never answered.
- Anything later than one second; a busy that never says true while it works, or stays true once idle.

## Box v79, 2 to 4: interactive and auto, the script columns, preferences

- **The script columns** (3): the script table has `reClassify`, `browserOnly` and `nodeOnly`. A script seen for the first time starts with `reClassify` true; a change of its hash sets it true again, in
  both modes; classification never sets both `browserOnly` and `nodeOnly`.
- **The verb `preferences`** (4): listed by the node; `{}` answers them all, `interactive` true by default; an unknown name
  or a wrong type is refused and sets nothing; `{interactive: false}` sets it, answers them all, and is kept in
  `spirit/state/app/testicle/data/preferences.json`.
- **Interactive** (2), the default: a changed script gets its row and its suite is flagged "needs running", and nothing
  runs by itself (once its start is worked off and it rests, no run has started); a press (`testicle.run`) runs that suite and only it.
- **Auto**: set by the verb, the server processes everything by itself: a suite flagged while interactive is run.
- Its test must try to break: a run started by itself while interactive; a changed hash leaving `reClassify` false; an
  unknown preference or a wrong type taken; the preference not kept in its file; auto that leaves a flagged suite unrun.

## Box v94: classification, and which general tests judge which scripts

- **The verb** `testicle.script.classify` is listed; it sets a script's `browserOnly` and `nodeOnly`.
- **By itself, in both modes:** six scripts written with their own tests are each classified by the server, `reClassify`
  false on each. A changed script reads `reClassify` true within its quiet second, before the classifier clears it.
- **By loading, the reasons read:** loads on the node, crashes in the page for lack of `require`: node-only. Crashes on the
  node for lack of `document`, loads in the page: browser-only. Loads in both: neither. Exits on the node with nothing
  thrown (as an app server does without `--state`): it has loaded there, so node-only. A syntax error, and a load that does
  not finish in 3 s: not classifyable, a red `classifyable` row of `spirit/testicle/scriptClassify/script.js`, severity 0.8. A script
  classified has no red row; each has a suite row of the classifier.
- **Classified first:** each one's own suite reports only after its `reClassify` cleared; a script whose `classifyable` row
  is red is tested in no other way.
- **The kinds:** a node-only script is judged by `-general` and `-node` general tests, no `-browser` one; a browser-only by
  `-general` and `-browser`, no `-node`; one that is neither by all three.
- Its test must try to break: a script left unclassified; the flags taken from the code instead of the loads; an exit read
  as a crash; a hang that never counts; a broken script still tested; a suite run before its script was classified; a
  general test of the wrong kind judging a script.

## Box v95, 5: the tables are never stale

- At start (it replaces "nothing is read at start"): every product script on disc has a live row; a planted script's own
  suite has its suite row.
- While the node is down a script and its own test are written, a script changed, a suite and a script removed. After the
  start: the new script has its row and its suite its suite row; the changed script holds its new hash; the removed suite
  is marked deleted with no current result, and the search shows none; the removed script is marked deleted.
- Its test must try to break: a start that reads nothing; a vanished suite whose results still show; a changed hash left
  stale; a removed script still live.
- **Only the suites that apply show** (Andy: *"WSL, MAKE SURE SUITES DON'T SHOW UP WHEN THEY'RE NO APPLICATBLE TO A
  SCRIPT. NOW!!!!"*): read as the script tab reads them, `suite.search` for the script, at once after it is classified: a
  browser-only script shows no `-node` suite, a node-only one no `-browser` suite; and the same after a restart. The kinds
  checks read only live suite rows.
- **The classifier changed, every script classified again** (Andy, on a script left red by the classifier before its fix:
  *"wsl, note that and make sure this doesn't happen again."*): after a change of `spirit/testicle/scriptClassify/script.js` a
  script classified before reads `reClassify` true again; a script that failed is tried again though it did not change
  (its `classifyable` row tested anew); each of the six is classified again.
- **After a start, interactive, suites waiting** (Andy: *"wsl, make double sure you catch this with a test."*): with
  chi's and psi's suites flagged and unrun, the node restarts, interactive kept; chi, changed while it was down, is
  classified with no press; psi, changed after the start, within 30 s, no press. And while interactive before the restart,
  chi written is classified with no press, its classifier suite row no longer flagged.
- **A start, interactive and nothing pressed**: every live script is classified.
- **Turned off and on, every table** (Andy: *"WSL, make sure that testicle related test take into account that testicle
  can be de-activated and restarted with a database out of sync with the file-tree, this affect not only scriptClassifier,
  it affects every single table in testicle."*): testicle turned off by `app.active` with the node up; while it is off
  zzdA's own suite loses one of its two tests, zzdB and its suite are written, zzdC and its suite removed. Turned on:
  the script table has zzdB and zzdC deleted; the suite table has zzdB's suite, zzdA's new hash, zzdC's suite deleted; the
  testicle table holds no current result of zzdC, and once zzdA's suite has run again, the test it lost is not current.
- **The classifier changed while the node was down** (Andy: *"ON STARTUP THAT IS. IT MUST FUCKING START FUCKING
  CLASSIFYING IN ANY MODE, RIGHT AT STARTUP, AND IT FUCKING DOES NOT!"*): `spirit/testicle/scriptClassify/script.js` changed while
  down; after the start every live script's `classifyable` row is tested again.
- **Interactive mid-classifying** (Andy: *"AND IT FUCKING STOPS CLASSIFYING WHEN I GO BACK TO FUCKING ITERACTIVE
  MODE!!!!!!!!!!!!!!!!!!!"*): the classifier changed, the server is switched to interactive while it classifies again;
  every one of the six is still classified, nothing pressed.
- **Every general test takes a list** (box v94, 2: *"else it will process all scripts listed in the arguments that fit"*;
  Andy: *"general tests ALL must accept a list as an argument, RIGHT?"*): two scripts that each break the rules are written;
  the runners `spirit/testicle/run/none/script.js`, `spirit/testicle/run/node/script.js` and `spirit/testicle/run/browser/script.js`, each handed both, name both in their failures (one fixed
  title per check, its answer naming each script that breaks it, goal/G47.2).
- **The server hands a general test a list** (Andy: *"WSL, write the reds for the server half of passing a list to
  general tests."*): a planted folder `spirit/zzBatch/` with its own `-general`, `-node` and `-browser` tests (each logging
  the scripts it was handed) and three scripts, one browser-only, one node-only, one both. Changed in one quiet second: the
  `-general` test runs once, handed all three; `-node` once, handed the two that run on the node; `-browser` once, handed
  the two that run in a page. One changed later: one run, that one. A press in a script tab still runs it for one script.

## Debug mode (goal/G47.1, box v143)

Andy: *"the testicle tests set the testicle server to \"debug\". in debug mode, the testicle server limits its scope to
\"run://spirit/app/testicle/ and only operates as if that were ALL the testables in the whole node"*.

- Since goal/G49.75 no test sets it: testicle in a lab tree is in debug mode, and Andy's own testicle, in no lab tree, sees
  the whole tree as before. No verb and no preference sets it.
- In debug mode, once the start is worked off, testicle's scripts are only those under testicle's git-ignored `temp/` folder, and the
  classifier judged only those (goal/G49.75: testicle's own real scripts are not its tests' fakes).
- Every planted world lives under that git-ignored `temp/` (`.gitignore` keeps it out, git holds nothing there); no
  `spirit/zz...` or `aa...` folder is in the tree.
- The suites that concern a file, in the checks, are only those under testicle's git-ignored `temp/` folder (and the classifier's).

## A run killed at its time limit (goal/G47.1, box v154)

Andy: *"make sure that a run aborted due to time-limit does not mark ALL assiciated suites as failed, andmust recompute the run."*, *"I was talking about the 120 minute RUN limit. that is NOT the same as a hang in a test"*, *"I'd agree to failing the suite currently running"*, and *"A suite that succeeds against a script and it's hash, MUST remain as success in the suite table. otherwise the run exceeding 120 minutes will NEVER pass"*.

Its world is its own: a scratch copy whose testicle.js has a run limit of 60 s in place of 120 minutes (the one `JOB_LIMIT_MS` line, changed in the copy alone), three planted scripts under `temp/zzLimit/` that one run of the `-general` test is handed in order, and a copy of that test in which `bHang.js`'s test works on past the run limit, inside its own test limit (5 minutes), so the run limit fires first and it is no hang in a test.

- `aOk.js`, reported before the kill: its suite row stays green on the same hash, and each of its test rows still passed.
- `bHang.js`, the suite running at the kill: red.
- `cLater.js`, never reached: its suite row is not red after the kill, no test row of it is failed, and a new run is computed for it, its suite row turning green.

## The run folder holds spirit and nothing else (goal/G47.1, the box, no pollution)

Andy: *"name-space pollution is 0.7"*; the box: *"Guard: after each suite, testicle finds nothing new in the run folder; red on the suite that made it"*; Andy: *"on your own NODE, you obviously OWN the run:// folder"*, so what is there already is never judged. The run folder's names are taken when a run starts; each time the run says a script is through (`suite.success`), what is new there since is that script's and that suite's: its test *"it leaves nothing new in the run folder"* is red at 0.7, else green. The names are taken again then, so the next script of a general run is not blamed for the same folder. A classifying run is not judged. Its test plants litter, whose own suite leaves a folder in the run folder and reports green: red there; lambda's suite, which leaves nothing: green.

## A test's temp folder is gone after it (goal/G47.1, the box, no pollution)

The box: *"A temp folder is cleaned by its owner: ... a test's in its own after. Guard: after each suite, testicle finds its temp folder gone; red if not"*; Q31 (Andy): the tests take their temp folders from `spirit/tempFolder/script.js`. A suite's folder is the helper's for its route, the suite's path without `.js`, on this node. When a run of one script's suite has ended, after hooks and all, that folder still there turns that script's and suite's test *"it leaves no temp folder behind"* red at 0.7, else green. A general suite's run over many scripts is not judged: its one folder is the suite's, and blaming each script for it would be wrong. Its test plants stray, whose suite leaves its folder: red; lambda's suite, which leaves none: green.

## A red that reached no verdict says so (goal/G47.6, box point 1)

The box: *"A crash or a hang stays a red on the script. The suite table is not mended; it gains one field, reason, shown as
the explanation of a suite's red: crashed or hung when no verdict was reached."* A scratch copy with three planted scripts
and a copy of testicle's -general test in which aCrash.js's test throws, bHung.js's never answers within its limit, and
cFalse.js's answers false; in auto mode each suite row ends red: aCrash.js's with the reason crashed, bHung.js's with hung,
cFalse.js's with no reason.

## The classifier compiles first (goal/G47.6, box point 3)

The box: *"The classifier compiles a changed script first, before it boots a scratch node; a script that does not compile is
a red on the script."* cw: *"'not charged' must leave the compiling script waiting to run, not green, since nothing judged
it."* A scratch copy whose classifier can get no scratch node, with a planted script that does not compile and one that
does: in auto mode the one that does not compile is red on its "it loads, so it can be classified"; the one that compiles
has no such row, red or green, and is still waiting to be classified.

## Dependencies are watched, and a change re-runs what depends on it (goal/G47.6, box point 3)

The box: *"a changed file re-runs the own suites of every script that depends on it, at any depth"*; *"the classifier loads
each script alone in its own process and records everything that load pulled in, the whole chain; a require that happens
only later, inside a function, is recorded while the script's own suite runs. They are kept in a new table of testicle's,
dependency, one row per script and each file in its chain."* A scratch copy in auto mode with four planted scripts and their
own tests: user.js requires lib.js as it loads, lazy.js requires lazyLib.js only inside a function its own test calls. Once
their own suites ran green, the dependency table links user.js to lib.js and lazy.js to lazyLib.js; a change to lib.js
re-runs user.js's own suite, which ends green again. The table's field names are the builder's.

## A suite leaves no process behind (goal/G47.6)

Andy: *"what about having reds for proccesses that are def dangling by aborted suites????"*; cw: *"once a suite run has ended,
killed or not, testicle looks for processes that run started that are still alive a few seconds later; if there are any,
the suite is red on a test like 'it leaves no process behind', and they are ended"*, *"The kill itself takes the whole
tree"*. A scratch copy with two planted scripts and their own suites: aLeft.js's starts a detached process that would sleep
120 s and answers at once; pressed, its suite is red on "it leaves no process behind", and that process is ended.
Testicle looks the moment the suite's process has ended, not a few seconds later: whatever it started that still runs is ended at once and the row is red (Andy, 2026-12-23, goal/G49.75: *"if all testicle row have reported, why the fuck not just KILL leftover processes instantly?"*; a fixed 3 s wait came before every look). Any of testicle's seven checks judged red turns the suite's verdict red, so a suite that left a process or broke the shared node or browser never shows green (Andy, 2026-12-23, Q39: *"yes"* to *"May testicle turn a suite's verdict red once any of its seven checks is judged red, so the verdict covers them?"*).
Testicle's eighth check, "it starts no node, browser or relay" (Andy, 2026-12-23, goal/G49.75: *"WSL, make sure that this is asserted, NO NODE, NO BROWSER and NO RELAY is started by ANY suite except the named exections (relay suite, publishdata)"*): once a suite's process ends, testicle reads the command lines its starts left in the run's SPIRIT_RUN_PIDS folder; one that starts spirit/server/script.js as a node or relay (spirit/path's startsNode), or a browser (an argument --remote-debugging-port), makes the row red under the run's script, or under each script of a batch, and names the start in the error log. A start that ended at once counts too. A classifier run, a stopped run, and the suites `STARTS_ALLOWED` of spirit/testicle/labNodes names (the relay suites, publishdata and the lab tool's own suites, the exceptions agreed for labRules, goal/G49.70) get no row. Like the seven, a red turns the suite's verdict red. The test has its node suite start a relay that ends at once, through spirit/job/run: red.
bKilled.js's starts a process and never answers; stopped by a press of another suite, the process it started ends with it.
A stopped run cleans up (goal/G48.4; Andy: *"WHY THE FUCK ARE TEST RUNS STILL LITTERING SHIT ALL OVER THE PLACE"*):
testicle asks it to stop before it kills, so stopped for a top red, zzLong's suite runs its test.after and logs its end
before its 40 s are up and before zzRed's suite starts.

## Classifying reconciles all four tables with the tree (goal/G47.1)

Andy: *"classification must bring with it a complete reconciliation of the dataset in its tables."*, and *"yes. that's what i
say."* to: whenever testicle classifies, all four tables are brought into line with the tree, nothing left behind; only
existing files live in the script table; suite rows only for a live script and a suite that exists; test results current
only under a live suite row; dependencies only between existing files, a script's list replaced whole each time it is
learned. A scratch copy in auto mode: aR.js and cR.js pull in bR.js, each with its own test; once green and linked, cR.js
and its test are deleted and aR.js stops pulling in bR.js. Then cR.js's suite rows are deleted and none of its results is
current; no dependency row names cR.js on either side; aR.js no longer lists bR.js; aR.js and bR.js keep their live rows.

## testicle cleans its lab before a run (goal/G47.1)

Andy: *"there ONE test process, it can bloody well clean up after itself and if neccessary before itself, it's NOT fucking
negotiating with any other process for fucking lab nodes"*, *"testicle can double ensure that no fucking lab nodes or
headless chromes are loitering about before AND after ever fucking run."* A scratch copy with a planted script and its own
test, and a stray process left running in one of the copy's lab node folders, written down in the lab's own record of the
node started there (`lab/node/<name>.pid`), as an aborted run leaves one: a press of the suite ends the stray before
the run goes on, and the suite then runs green.

Before every suite's run, not only before a busy stretch's first: on Andy's lab on 2026-11-19, classifiers stopped
mid-run held four of its six nodes for hours, because the runner stayed busy and never swept again, and testicle's own
suite starved on the lab. Set to auto, two planted suites of 25 seconds each run one after the other, the runner busy
throughout. A stray left on a lab node while the first runs is ended before the second goes on. Each suite marks its
start with a file in the copy's root, since no verb says which suite runs now.

The sweep costs the node nothing it notices (goal/G49.70): the run waits for it, the node does not. Until 2026-12-17 the list of processes was made with the node standing still, about a second on Windows before every run, and over the 1,338 suites then owed more than twenty minutes. Andy then asked: *"you have no method to predict when the sweep is actually necessary?"* Whatever loiters leaves a file, a lab node its record and a headless Chrome its profile folder, so before every run testicle looks at those two folders and lists the processes only when they hold something the last list did not know, or when a run was killed or stopped or the world was given up since. After the last run it always lists. A stray of each kind, put there after a run that found nothing, is ended by the next run; until 2026-12-17 the Chromes were looked for in a folder none had used since 2026-12-13, and none was ever found. A suite is pressed, and until its run is over no answer to preferences takes as long as 600 ms.

A suite is hung when it falls silent, not when it is long (goal/G49.70): from its first recorded check on, a check that comes more than a second after the one before is red, alone, and the run goes on; five seconds without a check end it (Andy, 2026-12-23, Q28: *"yes"* to *"a check past 1 s goes red alone and the suite runs on, stopping only a suite silent for 5 s"*), for every run alike: a single suite, a batch, a whole-tree run, a run granted the whole lab, a classification run. A run's clock starts when the run is launched: before that, the engine has the world hand the run its node, reset and repaired, so the reset is never inside the run's time; that start-up is guarded by the same five minutes. Until its first check it has five seconds (goal/G49.75; Andy, 2026-12-22: *"no more than 5 seconds for the first result of a suite"*, *"at least one test completed every second"*). The numbers and the clock that enforces them live in the engine's limits module, whose own suite asserts the clock on a simulated clock; debug has the same limits, no exception. This suite itself takes over six minutes on Andy's machine and was ended at five on every run, its last checks red unseen. The test hands a suite seven checks of 0.8 s, each inside the second between results, 5.6 s together, past the five seconds to a first result: all green.

A whole-tree run records under every script it judges, not under its runner, and each of those records counts against its silence (goal/G49.75). Only its runner's own records counted, so on Andy's WSL node the browser runner, recording steadily, was ended at 16:10 for silence, and its success never erased checkState's stale red. A suite ended at its limit, or one that ends hung or crashed with no verdict, leaves a current red under its own script and suite, "it ends on its own, neither hung nor crashed": that end left the suite row red and no red row at all, so no count showed it. Its next run that ends on its own erases that row, as any title not reported. The test hands the none stand-in two checks of six seconds under two other scripts, over debug's ten together: all green, no such red. Then one of twelve: ended, and the red is there. Then none: the red is gone.

A suite's time is what its own process took, from its start to its verdict: the sweep, the snapshot and the world before it are not counted, as they once were, which mixed up "fastest first" and the ttl.

The queue's part of the ttl, the time of every suite flagged to run, is worked out when a run starts and after that only as often as it costs a twentieth of testicle's time. It was worked out with every single result: 200 ms for 1,338 suites on Andy's machine, while nothing was sent, so the results of a suite reached his screen in bursts, up to 1.4 s late.

The time left is worked out at most every 200 ms, and again whenever a run starts or ends (goal/G49.75). Held 200 ms across the end of a run, the stream told the time left of a run already over: a row written after it carried that figure, the one-second tick corrects only figures it told itself, and testicle rested with its stream saying seconds were left. Set to work, the classifier told nothing, its start reading the figure from before it began.

What a check waits for its world, the lab node and the testicle on it, is not its own time (goal/G49.75): every call to that node and every wait on it go through `test.waits`, as testReport's spec says. Counted against its one second, a check running a pass of six fake suites, about 350 ms each, ran out, and every check needing that pass failed after it. A check that proves nothing happened waits first for what comes: testicle resting, or the file event of its own write heard on the node's stream, as a write to a test json is no change to testicle and turns it busy for nothing.

The fakes' slow tests wait in short steps, not on one timer: a test that sleeps on a fixed timer is red by its own title, and a script with that red jumps the queue.

A test's best time holds for the test it was measured on, by the hash of its own body, whatever changed in the script or the suite around it (Andy, 2026-12-22, goal/G49.75: *"the limit is 1.5 of a successful RUN, measured"*). A script that got slower is red: that is the point. Only a check that passed hands its time on: after a red the check gets no time, so 1 s, and its next green measures it anew.

A row's last time is never erased (Andy: "why would the last time-measurement of a testicle row EVER be erased"): the ttl reads it. A run on a changed script, suite or test, and a red run, store their own time; only a green after a green on the same code keeps the least of the two. A red row hands its time to no limit, and no old time is paired with new code, which covers the case above. Until this, every change to a script set the times of its rows to 0 and the ttl fell back to suite averages.

This suite clears the generated notes of the whole tree it is given, so it keeps every test/script.json before and puts them back after: left out of the shared world, they made three checks of the next suite red.

A run that is stopped also ends every process its own folder of process numbers names and that still runs, without waiting for the list of processes: on a busy machine that list came too late, and the grandchild of a stopped suite stood.

A suite stopped by a press waits in the queue once, however many presses stop it.

A testicle run inside a world, as this suite runs one on the node its runner provides (goal/G49.70), sweeps every loiterer but the lab slot it runs in, found up its own process chain: the world's node and Chrome stand. Before this, its sweep ended the world's Chrome, and the next suite's pages drew nothing. After the runs above, the world's Chrome still answers.

## A completed run sheds the titles it did not report (goal/G47.4)

The box: *"titles that did not report for a completed run of a script/suite combination, will be completely erased from
the data base. no point keeping history for something that unstable"*, *"killed or crashed run of a script/suite deletes no
testicle rows."* It replaces goal/G47.1's retiring of such a title (its rows kept, current no more). A planted
`temp/zzStale/` whose own suite reports "stale one" green and "stale two" red. A run of "stale one" alone (a title) touches
nothing. Rewritten to report "stale one" and then a test whose body throws, its run ends crashed: "stale two" keeps its
rows. Rewritten to report "stale one" alone, its run completes: "stale two" and "stale boom" have no row at all, and the
suite shows green.

## The whole-tree runs, and their success erasing old reds (goal/G49.27)

The decision (Andy's "ok" to cw's line, Desk G49.27): *"testicle runs each runner once with nothing handed, whenever the tree
changed and its queue is idle"*, *"that run's success is what erases the old reds"*; box v8: *"when a whole-tree run's success
comes, under the suite's own script, testicle erases that suite's rows under every other script not reported since the run
began, so a file that turned green loses its old red. A run handed one file erases that file's rows only, never the other
files'."* In debug mode the runners are stand-ins its test plants at the same paths under `temp/`, each logging its start
and what it was handed; the none stand-in's whole-tree check fails a file of `temp/zzWhole/` holding ZZBAD or with a
`<name>.bad` beside it. Planted with a.js and b.js failing, the tree changed and the queue idle, the three run once each
with no argument, none, node, browser; an unchanged tree starts none. Its run set a red under a.js and b.js. b.js fixed by
taking `b.js.bad` away (b.js itself unchanged, so no run is handed it), the runners run again, and b.js has no row of that
check left, a.js its red. A run of the none stand-in handed c.js alone (a flagged row made by a testicle.set) follows
no whole-tree run, and a.js keeps the very same red row.

## testicle.title renames a test (goal/G47.4)

The box: *"a new verb testicle.title will change a testicle title, the script, suite AND oldTitle arguments must match an
existing row exactly, and the new title must be valid and not exceed max_title_length"*, *"testicle will refuse a title
change if it would lead to a duplicate within the suite, or if the string can not be found excatcly once as a literal in
the suite file"*, *"the title will be naturally replaced in the suite file itself"*, *"testicle will update all testicle
rows for that suite/title (for all scripts)"*, *"the changes in the suite file, if successfull will immediatelly pushed to
Origin"*. Refusals: `no-such-test`, `bad-title` (the description rule's words in `why`), `same-title`, `duplicate-title`,
`not-found-once`, `suite-has-edits` (the suite or its spec has edits of its own), `push-failed` (the file, its spec and the
rows put back). The suite and its spec are committed alone, by path; origin moved meanwhile is taken first, then pushed
again. Owed here: a world with a local bare origin (the lab's repo has none, so a push from a lab node fails safely).

## goal/G49.65: switching to interactive stops the run

Andy, *"all, go."* on stopping testicle's run when publishdata switches it to manual. A run testicle started itself ends when
the preference turns interactive, is not started again while interactive, and runs once testicle is back in auto.

## runAll (goal/G49.60 issue 3)

Andy's box: *"new verb runAll … produces a full run of all mechanical tests, fastest first, slowest last … results in a stored object in testicle's state data: runAllResults.json … runAll will cancel/abort any currently running tests, mark every suite as needs running, and then run the whole thing"*, and the file *"stores for the last 10 runs"* the suites (run, red, green), the tests (run, red, green), the hangs and crashes, and the duration. Judged on the same three fakes:

- `runAll.json` sits beside `run.json`, and the verb is served.
- Asked with nothing changed, each own suite runs again.
- The own suites run in the order of their last times, quickest first. The fakes are given 0, 300 and 600 ms.
- Asked while a run goes on, that run's process is ended and the suite runs again whole.
- A finished runAll is in `data/runAllResults.json`, a list of runs oldest first, each `{suites:{run,red,green}, tests:{run,red,green}, hangs, crashes, ms}`: the names `hangs`, `crashes` and `ms` and the order are this test's reading of the box, to be corrected if the build names them otherwise.
- Past ten runs the oldest is dropped.

## A test json is no change of the tree (goal/G49.60)

Andy: *"ALL FUCKING FIX"*, after testicle ran without end because the classifier writes a `test/<name>.json` beside every script it classifies: a write to such a file is no change of the tree, so no whole-tree run (none, node, browser) is owed by it; a change to a script still owes them. Judged with the three runners planted: a test json written, none starts; a script touched, all three start.

## Switching to manual ends the classification run too (goal/G49.60)

- Andy: *"switching to manual MUST FUCKING KILL BOTH JOBS IMMEDIATELY WITH NO FUCKING GARBAGE LEFT BEHIND"*. A classification run in flight is ended at once when testicle is switched to interactive, its process gone within four seconds and not started again while interactive.

## One preferences object (goal/G49.60)

Andy: *"change the motherfucking preference verb to one fucking object (spirit.type.object.testiclePreferences)"*. The verb `preferences` takes `{preferences: {…}}` and answers `{preferences: {interactive, scriptJson}}`: `scriptJson` is false by default, set and answered like `interactive`, a name the object does not hold or a value of the wrong type is refused and nothing changes. Every call here sets `interactive` through that object.

## Clear generated info (goal/G49.60, box v46)

Andy: *"give me an arming button to delete ALL fucking script.json files"*, then *"a clear-generated-info button"* that keeps the spec. Its verb is `script.json.clear` (named in the box as one of the three verb changes of the item), declared in its own `scriptJson.clear.json` beside `runAll.json`, no argument, answering `{}`, kept to its caller by the standard call and grant rules, no check of its own.

- Every `test/script.json` keeps its `spec` root and loses all else it holds (`fact`, `cognitive`, an old `gaps` root, anything else); a file with no `spec` root has nothing left and is deleted.
- It touches only the files: no suite is flagged, no script is owed a classification it was not owed, so in auto no run starts for it.
- It never gets in the classifier's way: a classification run in flight ends by itself and its answer is kept.

## In manual the classifier never starts by itself (goal/G49.60, box v46)

Andy: *"the classifer run never changes. it always classifies everything outstanding. it just doesn't start automatically in manual mode"*, and *"in manual classifier should just run as start of a manual test-run"*.

- Interactive (manual), nothing pressed: no run of any kind starts, the classifier included.
- A job started by hand (a `run` of a suite) starts the classifier first, which classifies everything outstanding, and the job runs after it.
- In auto the classifier starts by itself as before (the tests of auto stay as they are).

## The exposed side table and its two verbs (goal/G49.60, box v46)

Andy: *"the exposed side table needs a second verb spirit.app.testicle.exposed.set(script,exposed.spirit.path)"*, and one verb `exposed.get(script)`. Both are named in the box as verb changes of the item, each declared in its own json beside `runAll.json`, kept to the caller by the standard call and grant rules.

- `exposed.set` takes `script` (name, hash, size, as the classifier loaded it) and `exposed` (the whole list of exact spirit paths), replaces that script's rows with it and keeps the hash it was given, answering `{}`. An entry that is no spirit path, a list that is no list and a script that is not there are refused, and nothing changes.
- `exposed.get` takes `script`, a script's file, and answers `script`, `exposed` and `stale`: stale is true when the hash filed is not the script's hash now (the sha256 of the file's bytes); a script never classified answers an empty list and stale true, so an empty list with stale false means it exposes nothing; a script changed since answers its old list with stale true.
- The rows of a script are dropped with the script: no table of the database holds an entry of a deleted script.

- Lab nodes (goal/G49.60, box v50, Andy: *"testicle has to make sure that publishdata and the test processes do not compete for lab nodes"*): while a publishdata job runs (goal/G49.75, box v40: read from that job's row, no preference), testicle starts no run, a press by hand waits and runs once the job has ended, and in auto the flagged suite starts then; none is refused. A publishdata run cancelled leaves no pause: a second run pauses again and its cancel frees again. The tests run a stand-in publishdata cgi that only stays alive, and cancel it.

- A suite comes back when the script fits it again (goal/G49.75, Andy: *"GET ALL FUCKING REDS TO SHOW ON ALL PLATFROMS!"*, *"ASSERT THAT EFFECTIVELY!"*): a classification drops the whole runners a script no longer fits, and gives back every whole runner it fits again, its row live and owed a run; so does testicle's start, for every script, so a node whose tables lost a suite under an older class gets it back. Before, a script once classed node only kept no browser suite after it was classed for both, and its page reds showed on one node and never on another. Andy: *"ASSERT: suite selection for scripts is instantly re-evaluated by classify."* The classification verb changes the suite rows before it answers, so the check waits for nothing: it classes the node-only fake for both and reads the browser suite back the moment the answer comes, then classes it node only again and reads it gone the moment that answer comes.
- Publishdata and the suite and classify runs never cross (goal/G49.75, Andy: *"is it asserted that publishdata and classify/suite runs CANNOT cross each other?"*): a suite running when a publishdata job starts is stopped at once and nothing starts while the hold lasts; a pressed suite whose script is owed a class starts neither the classifier nor the suite while held, and once let go the classifier runs first. A classification already running when the hold comes is let finish; publishdata waits until testicle is not busy before it measures. Nothing started is judged once testicle rests, busy false, after the press or change: a check never watches a window for nothing to happen (goal/G49.75, an until that runs out is a sleep).

- Issue 11, the split, exposed first: `spirit/app/testicle/exposed/` with its own `script.js` and `test/script.js`, and the engine's source holds no SQL on the `exposed` table (the table's create, reads and writes live in the branch); the engine's own tests stay green around it.

## run.all.cancel (goal/G49.70)

Andy, 2026-12-14: *"the cancel button on the runAll job needs a verb on testicle: cancelrunall or sumfin... and testicle needs to manage the cancel and the cleanup"*; box v46, green from all three: `run.all.cancel`, request `{}`, reply `{cancelled}`, true when a Run All was going, false when none. Its description file `run.all.cancel.json` sits beside `run.all.json`, names a description and takes no argument, and testicle declares the verb beside `run.all`.

- With no Run All going it answers cancelled false and starts nothing.
- In manual mode, during a Run All whose first suite is slow, it ends that suite's process, answers cancelled true, and no other suite starts afterwards (the forced queue is dropped, and manual mode runs nothing else).
- The suites the Run All marked as needing to run and has not run stay marked, and nothing runs.
- In auto mode it drops the forced queue the same way, and testicle goes on in its own cycle: the marked suites still run by need, not forced.

## The time left of the suite run (goal/G49.70)

The suite run is testicle's own and is no job of the spirit job system (Andy), so its time left is told on testicle's own stream, the monitor row it already sends, in the field `ttl` (Andy's word): the milliseconds left of the suite run in progress, the sum of the times of the suites still owed a run, a suite's time the sum of the fastest known times of its tests, less the part of the running suite already gone, never below zero. The test times three own suites by pressing each once (1, 1.5 and 2 seconds), then asks for a Run All and listens to testicle's stream while it runs: it carries `ttl`, at least three different values are heard, the first above zero, none above nine seconds (the three times and the gaps between). The last one heard is 0: when testicle is idle again the time left says so (Andy: *"the ttl is supposed to tell me how long i have to wait until i can expect the testicle to be idle"*).

The classify run tells `ttl` the same way: the average of the times of the successful classification rows (a script without one takes the average so far). The test sets the classifier stand-in to take a second per script, classifies the three fakes once so that their times are known, then classifies them again while it listens to testicle's stream: `ttl` is heard, at least two different values, the first above zero, the first at least four fifths of a second for each script but one of the classifier's `total` in `running` (the owed classifications are counted at the measured time of one), none above one and a half seconds for each of them plus five minutes (in auto the suites still flagged are counted on top), none above an earlier one, and the last 0.

The `ttl` is revised after every recorded result (Andy: *"it's easy to revise the ETA after every recorded result"*): a suite of four tests of a second each is pressed once so that their times are known, then pressed again while the test listens to testicle's stream: `ttl` takes four or more different values, the first above zero, the last below the first.

The running suite's part of the `ttl` counts each of its tests not yet heard in this run, testicle's seven checks among them, at its own last time plus an equal share of the suite's extra: its last whole run, from its start to its verdict, less the own times of all its tests (Andy, 2026-12-23, goal/G49.75 Q36: *"yes"*; *"a suites measured time will always be much more that the sum of it's measured tests"*, *"that delta needs spreading across the remaining tests"*). The seven checks are judged after the verdict, so their time is not in the suite's own (Andy: *"should not be billed against the suite but added to the total test-count of a suite"*). Before, only the tests' own times were counted, and a suite that needed seconds showed a few ms left.

The `ttl` is the wait until testicle is idle (Andy: *\"in manual I can expect testicle to be idle when the test I run is expected to finish, in auto it's when everything is finished\"*): in auto it counts every suite flagged to run, less the one running, and every classification owed at the measured time of one; in manual only the run in hand, a Run All counting what it queued; with the labs held the queue is not counted; it falls with every recorded result and is 0 at the end. Tests: two scripts changed together in auto, the first `ttl` heard holds both suites' known times (2 seconds or more) and the last is 0; two scripts changed in manual and one suite pressed, no `ttl` above one and a half seconds, that suite's own time and a half; two scripts changed in auto while a publishdata job runs, no `ttl` above zero is heard, and once the job has ended a `ttl` above zero is heard (so the silence before was not a deaf test).

Not red here: the eta of the gaps job.

- Busy is one flag (goal/G49.70, Andy: *"MAKE SURE YOU CHECK THAT running status on ONE FUCKING PLACE"*, the 🛌 switching back and forth): in auto, with two suites flagged, testicle's stream carries busy true from the first job and never false between the two suites, and false once it is idle. The red reads the busy flags and the suites named in the running rows of the stream; fewer than two suites heard is a failure, so it cannot pass on one run.

- The red count counts only rows of scripts on the disc (goal/G49.70, Andy's Red 583 against 79 reported on 13 December; cw found rows of a script whose folder was spelled in mixed case, gone from the disc): the red count in testicle's stream is the same after a red row of a script gone from the disc is planted as before it; a red row of a script on the disc raises it by one. The red plants the first and then the second row in testicle's own database and reads the counts of the stream.

- While testicle is busy the stream never says ttl 0 and every status message carries the whole state (goal/G49.70, Andy: *"WHERE THE FUCK ARE THE STATUS BUBBLES"* after a restart in auto): the page shows the ETA and time/test tiles only while ttl is above 0, and a fresh start in auto said busy true with ttl 0 while 937 suites were owed; each message replaces the node's last one, so each carries busy, running and ttl, and the job row it rides in carries the last reported owed, reds and blues, the one copy of the counts (goal/G49.75, Andy: *"green number from TWO places in the stream??????"*).

## A hung or crashed general red comes back only on its own change (goal/G49.70)

Andy: *"NO SECOND TRIES"*. A general row judged red with the reason hung or crashed is not flagged again when the tree changes shape (a json or md written anywhere, a script come or gone); it is owed again only when its own script or its suite changes. Before, every red general row came back on each such change, and a batch that hung started over on the same scripts without end.

- Its test must kill a general batch on a hung script, write a json into the scope, and find the row still unflagged; then change that script and find it flagged.

## The ETA guesses a suite with no time (goal/G49.70, Andy: "the ETA should guess at unknown time, averaging known times")

- An owed suite counts its last whole run; with none, the average whole run of its kind: of the same general runner for a general suite, of every own suite for an own suite. Never nothing. The averages are worked out each time the ETA is, nothing kept between.
- With no timed suite of its kind, the average of every timed suite, of any kind (goal/G49.75, cw). The running suite too: with none of its tests timed, its time left is that guess less the time it has run, not 0. A run of a suite never timed said busy with no time at all, and since 137de2118 was not told at all. With no timed suite at all, the average time of every timed test. Classifying is no suite run and counts in none of these. Only a testicle that has measured nothing at all knows nothing: busy, it tells busy and running with no time left, never a ttl of 0 (goal/G49.75 Q8, Andy: *"the moment you have ONE single testicle measured, a guess is already .001% educated"*).

## Pairing by the two rules, nothing kept (goal/G49.70)

- No list of the tree is made to pair scripts with suites (Andy: "the script table keeps the scripts, and the suite table allready keeps every suite that runs for every script"): a file's suites come from the two rules alone, its own test beside it and every general runner found in spirit/testicle/run; a changed runner re-flags every production script of the script table; a Run All finds the scripts with no rows from testicle's view of the tree. Nothing of it is kept in RAM: it is worked out when asked; testicle's tools (testReport, testModule, headLessChrome) and the classifier are no production scripts to the general runners.

## One list: the flagged suite rows (goal/G49.70, Andy: "the testicle server on auto simply chews on the outstanding jobs indicated by the database")

- A Run All flags every runnable row of the suite table and keeps no queue of its own in RAM; while it runs, testicle takes the next flagged row as in auto, interactive or not, and it ends when none is left. Cancelled, it stops; in auto the flagged rows still run.
- The ETA is the running job's rest, the scripts owed a classification, and the sum of the flagged rows' last whole times (a row with none counts its kind's average); nothing of it is kept in RAM between two counts. Before, a Run All's queue held one entry per general runner with the summed time of all its scripts, fixed at the start and never debited as they finished, which kept the ETA far above the work left (318 minutes against about 91 on Andy's node).

## The ETA may rise (goal/G49.70, Andy: "testicle must make the best effort at all times to estimate the ETA as accurately as possible, a revision of that estimate is not an error")

- No figure is held: when the run goes slower than its stored times, or work is added, the ETA streamed rises to the new estimate (Andy: "saying 90 minutes when it's REALLY 120 is WAY WORSE"). Before, a figure once streamed was kept while the work left grew by less than 5%, so a run slower than its times showed the old figure until near its end.
- Its test: four tests of a second each are timed, then run again six seconds late; a `ttl` above 4.5 s is heard and the last is 0.
- The pace is judged like with like: the wall time of the run so far against the stored whole times of the suites it finished, each with its start, plus for the running suite its start and the stored times of its tests done. Before, the wall time was set against the tests' own times alone, so a suite's start, already inside its stored whole time, was counted twice, and a run of quick tests showed many times the real wait (7h 39m on Andy's node, with 545 suites left).
- Its test: a suite of a three-second start and twelve tests of 200 ms is timed, then run again the same; while less than 600 ms of it is left by its parts, no `ttl` above one and a half times those parts is heard. Red before the change.

## The lab snapshot, taken by testicle for its runs (goal/G49.70)

Andy, 2026-12-16: the lab nodes are updated once per run. Testicle takes the lab snapshot (labNodes `snapshotNow`) and hands it to every run it starts as `SPIRIT_LAB_SHA`, and nothing more, so no run scans the checkout itself. It takes it again when its file watch saw a change since, when the checkout's commit moved, and at the start of a Run All; a lab it cannot snapshot hands nothing, and the runs take their own.

- Its test: every run started after a point carries a sha and no commit.
- No run works in the tree of the node that launched it (goal/G49.75, Andy: *"tests are NOT allowed to touch the node that launches/runs the tests"*): every run testicle starts has its folder outside that node's run folder, in a lab tree of the suite pool, and preloads nothing from that run folder. A suite reaches that node only through a door that lets testicle's own calls through and refuses every other. Its test: every stand-in suite logs its folder and its NODE_OPTIONS, and neither names the launching node's run folder. Before each run the suite tree's `spirit/state` is emptied but for its own node identity, which it keeps from run to run as a node's tree does: relayAuth makes one on load, and a fresh one each run was new litter in the run folder and moved the tree's temp root mid-run.

- What the state stream says runs (running) carries started, the time the job began, for the classifier as for a suite, so the status tab counts the classifier's seconds too (goal/G49.70, Andy: *"i didn't say: drop the seconds."*).

- Before a suite that asks for the world node, and no other (goal/G49.70, Andy: *"the risk of using the common, provided node is: all following tests might fail if the node is not repaired for every suite"*, *"and extra tabs are cleared before every suite"*): the world asks its node a plain question; turns on every app with a server; and disposes every browser context a suite left in the one Chrome, so each suite finds the default tab alone.

- Every process a suite starts, and their children, start with their window hidden (goal/G49.70, Andy: *"i have consol windows popping up all over my screen!"*): processRules has every process start through spirit/job, which hides each one, and leaves its number in the run's SPIRIT_RUN_PIDS folder (goal/G49.75).

- The node is reset only for a suite that uses it, and only if another suite had it since the last reset (Andy: *"a suite also knows if it needs a clean node or not"*, *"you're acting like a disease requires you to kill each patient thoroughly, including funeral, and life-insurance payout."*): 335 of 491 suites never ask, and the reset took 2.1 s before each. testicle hands every run the world's address for asking (SPIRIT_WORLD_ASK); the first provided node or page of a run asks there. A reset or repair that fails starts no new world: the world says @@BROKEN, testicle logs which suite left the world broken, tells it on its stream as `broken` (shown on the status tab), runs nothing, and tries a world again every minute; once one comes up, `broken` is empty and it runs again (Andy: *"if a reset fails no new world is created, then we fucking fix the problem."*; goal/G49.70, Andy: *"after a suite most of spirit.state (except the key pairs) must be cleared"*).

The running field names the suite, the script it runs now, when it started and how many tests it has told, and for a general suite over many scripts their number (`total`), not their list: the list of hundreds of paths grew testicle's job row past the payload limit, and the node dropped its app part whole, busy included, so the page showed nothing running while it ran (Andy's Windows node, 2026-12-18).

run.red (goal/G49.73) marks every script and suite pair that holds a red current test row as needing to run, and only those, and runs them on the same queue; a whole-tree run with a red row is owed again; the pairs run.all leaves out stay out; the job running is not stopped. Tested: of three own suites, one red and two green, run.red runs the red one again though nothing changed, and neither green one.

## suite.whole.lab (goal/G49.75)

The engine names no suite. The running suite asking before its first result gets the whole lab, `{started: true}`: the shared node and Chrome are shut for it, and its limits are those of every run; asked for a suite that is not running it refuses `suite-not-running`, after the suite's first result `suite-past-first-test`. Judged: a planted suite of two slow tests asking with `test.wholeLab()` runs green, and the verb asked before, during the first and during the second test answers so.

## The classifier and its parts (goal/G49.75)

A classification is judged against the classifier and its parts together: the scripts its code names by a written full path (spirit/path's scriptsNamedIn) and the mount page it loads scripts on. A change to any of them classifies every script again, as a change to the classifier itself does. Judged: the planted fake classifier names a planted part; a change to that part classifies every fake again.

The owed count tells every suite testicle will still run (goal/G49.75, Andy: "my windows testicle says 0 suites owed, and it's still running suites?"): the suite rows flagged, each suite waiting in the queue with no flagged row (pressed, or stopped and put back), and each runner over the whole tree owed since the last change of the tree. It counted only the flagged rows, so after a change it said 0 while it ran the three runners.

runAll fastest first is checked on set times, not measured ones (goal/G49.75, Andy granted: "IF YOUR JUST CHECKING IF THE FUCKING TESTICLE SERVER ACTUALLY SORTS SUITE FROM FAST TO SLOW, WHY THE FUCK WAIT FOR MULTIPLE SECONDS ON THAT SHIT"): the check writes the three own suites' last times, 1, 2 and 3 seconds, into the suite table and runs all; the fakes answer at once. It planted fakes 0.3 s apart and measured them, and a suite's start on a busy machine varies by more than that, so it failed by chance since 2026-12-20.

## The run's node, browser and app servers survive every suite (goal/G49.75)

Andy, 2026-12-22: *"ASSERT THAT THE ONE NODE AND ONE BROWSER SURVIVE EVERY FUCKING TEST RUN FROM START TO END. ASSERT THIS FOR APP SERVERS, TOO. NONE OF THEM IS ALLOWED TO CRASH OR HANG."* After every run that was handed the world, before the next run starts, the engine asks the world (a GET on its ask address) and writes three rows under the run's script, or under each script of a batch: "the run node survives it: the same process from before, still answering", "the run browser survives it: the same process from before, still answering" and "the app servers of the run node survive it: each the same process from before"; what broke goes to the error log by name. A classifier run, a run in a nested testicle (no world), and a run granted the whole lab (the engine shuts its world for it, on purpose) write none. The comparison itself is checked in the headLessChrome suite (lifeVerdict).

## No hand limits (goal/G49.75)

Andy, 2026-12-22: *"NO HAND-LIMITS ALLOWED. ASSERT THAT!"*. Testicle offers no verb to set a test's limit by hand: testicle.time.limit is gone, with its form on the detail tab and its column in the table's reads and writes. The engine hands a suite only its tests' best times. The check asks testicle.time.limit for a test that has a row: refused, and the row holds no limit.

## A hold is on a script (goal/G49.75)

Andy: *"what th testicle server REALLY is supposed to hold is a MOTHERFUCKING SCRIPT! not one stupid testicle row"*.

- `script.hold {script, holder?}` holds a production script with at least one current red, in any suite; the hold sits on the script's row of the script table, with its time.
- Refused: no script (`key-missing`), a suite or no production script (`not-a-production-script`), a script with no red (`no-current-red`), a holder that is not the asker (`not-the-asker`), a script another holds (`held`).
- Asked without holder it says who holds it; the holder asking lets it go. A hold older than an hour has expired, and a hold ends when the script has no red left: it is cleared from the row.
- `testicle.hold` is no verb any more, and the testicle table holds no `heldBy` or `heldSince`.

## No history beyond its shed point (goal/G49.75)

Andy, 2026-12-22: *"NO EVER-GROWING MOTHERFUCKING LOGS!!!!"*, *"NO FUCKING KEPT MOTHERFUCKING HISTORY BEYOND ANY SHED-POINT"*, *"IS THE FUCKING DELETION OF DECREPID testicle.db rows ASSERTED??????"*. A check's row is retired only when its result flips; each check keeps its ten latest flips, and when a new flip comes every older retired row of that check is deleted, completely (the table's shed, checked in its own suite). A run that ends on its own without a title deletes every row of that title, current or retired: the check says no row of it is left.

## A killed run reddens only itself (goal/G49.75)

A run of a script's own suite that ends with its verdict, neither killed nor hung nor crashed, has heard every title the suite still has: the rows of any title it did not report are deleted, testicle's seven checks aside (Andy, 2026-12-23, goal/G49.75: *"WHEN A … TESTICLE TITLE CHANGES, NOTHING WITH THE OLD TITLE IS KEPT … DELETE THE OLD ONE COMPLETELY"*; a title changed in the suite file left its old rows for good, as testicle.rename only works while the old title is still written).

Andy, 2026-12-23: *"DID i EVER FUCKING RULE THAT ONE FAILED TEST (takes too long) is supposed to make all other tests in a suite red???"*, *"a test that takes too long goes red. no stop of the suite."* A run the engine kills at its limit is red on 'it ends on its own, neither hung nor crashed' and on the test it stalled on, as its reporter says; the tests it never reached keep their rows as they were and are judged on the next run that reaches them. The engine no longer marks every row it did not hear from red: that turned one stall into a red for every test after it, and for titles the suite no longer has.
