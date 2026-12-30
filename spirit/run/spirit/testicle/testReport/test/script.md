# spirit/testicle/testReport/script.js

The product test system's reporter: every suite in `spirit/run` says its tests through it, and it reports each one to
testicle. Its one test is `./script.js`.

Every test inside a suite has a title unique within the suite. Every test supplies its severity and reports itself to
testicle, with the appropriate severity if it hangs or crashes, else with the default severity. A test holds one single
string, its title, which goes with the report, success or failure. The report carries the tested filename, scoped to
run://; the suite filename, scoped to run://; the test title; the result (success or fail); and the severity of a
failure: default (0.2), general rule violation (0.4), crash or hang (0.7), security (0.8).

## The call

    test.run(title, severity, body, limit, opts)
    test.after(fn)

`opts.script` (optional, for `spirit/testicle/scriptClassify/script.js`, which judges a list of scripts in
one run) names the script, scoped to `run://`, that one result is reported for, in place of the suite's own; a title is
then said once per script, and the same title for two scripts is no repeat.

`body()` returns `true` to pass and `false` to fail; it may be async. A test's one string is its title: anything a body
returns but `true` is a fail, and its text is thrown away, printed and reported nowhere. A test names no time limit
(no quick, slow or long): the reporter gives it 1.5 times its best
time, at least 50 ms, or 1 s before it has one; a test has one try: past its limit it runs on to its end, red and slow, with the
ms it took; one not ended 5 s after it began is cut there, red as a hang. `opts.why` stays for a setup check, saying what it stands up. `test.after(fn)` runs once every test has run, whatever
they did. The tests run one at a time in the order given; the reporter prints the script as a heading where it changes,
a line for each test, its title and its mark (✅ or ❌), reports each, then prints the completion line and ends the
process, its exit code 1 when a test failed.

## Requirements

- A body returning true passes, its title printed with ✅; returning a string or false fails, its title printed with ❌.
  The string is printed nowhere.
- **A crash and a hang**: each test is raced against its own time limit; a body that throws, rejects or is still running
  at its limit fails, its title printed with ❌, the error printed nowhere; the tests after both still run. Both are
  reported at 0.7, under the test's own title.
- `test.after` runs once every test has run. The completion line counts every test; the exit code is 1 when one failed.
- **The report**: each test to `testicle.testicle.result` of the node of its checkout (spirit.js reads the port from that
  checkout's `spirit/state/environment.json`), once, as a plain branch call through the spirit object the reporter was loaded with (no retry, timer, warm-up or snapshot of its own); a send the node refuses is not sent again, it is counted lost and the suite ends red, saying so; `{script, suite, test, verified, severity}`: the script tested and
  the suite scoped to run://, the title as the test, the result, the severity the test gives. A failure's words never go
  into the title.
- **A general test** reports the file it judges, its argument, as its script.
- **One test alone**: `--test <title>` runs the tests up to and including it, and none after, so a test that depends on
  tests before it still has them run.
- A title said a second time in one suite fails the second time; a severity outside 0.0 to 1.0 fails its test.
- A title keeps the description rule of `spirit/type/string/description/script.js` (test titles are limited by
  DESCRIPTION_MAX_BYTES): at 128 bytes it passes, at 129 bytes its test fails, counted in bytes, printed whole.
- A suite runs only when testicle started it; there is no way to run a suite by hand: started with no testicle run mark (SPIRIT_TESTICLE_RUN, which testicle's runner sets for every suite it starts and a suite's own children inherit), the reporter says so, runs no test, reports nothing and exits 1.
  A mark alone is not enough: the run's pid folder (SPIRIT_RUN_PIDS, named by the mark, in testicle's `pids/`) must note the suite's own process, as spirit/job's run does for every program it starts, and the testicle process the mark names must be alive. `test.runVariables` names both, for the tests that start a child suite.
- With no node, a suite still prints its lines, and every report it could not send is lost, as above: it says so and exits 1.
  A suite runs only under testicle, so a node that does not answer is testicle gone mid-run,
  never a checkout run by hand.
- The run mark is a line, not a lock: any value passes it, so a runner that sets the mark itself still runs.
- A suite that sets a stand-in global spirit object still gets its results recorded: the reporter keeps the spirit object it was loaded with, and a script the spirit object loads sees that spirit object while it loads.
- Every suite starts as the server script with `--run`, which loads the spirit object first; the reporter loads nothing of the core itself, and the run folder is `spirit.runRoot`.

## How it is tried

A scratch run tree under the system's temporary folder holds a copy of `spirit/` and of `../script.js`, planted suites
using it, and an `environment.json` naming a fake node this test stands up: it keeps every `testicle.testicle.result`; the
reporter reads testicle's interface from disc and asks the node for none. A second scratch tree has no `environment.json`. No live
node is touched.

## What its test must try to break

- A failing test reported under its failure words, or by its place; a test reported twice or not at all.
- A crash or a hang that ends the suite, or is reported under another test, or at another severity.
- `--test` running tests after the one named, or not the ones before it.
- A suite that stops printing when no node is there, or ends 0 with its reports unsent.

- **Stopped, it cleans up**: test runs leave nothing behind. A
  suite asked to stop while a test runs runs its `test.after` and ends by itself within 10 seconds, so what it started is
  cleaned up before anything has to kill it. Asked by the message `{ stop: true }` on its message channel (node's ipc),
  which works on every system, and by SIGTERM where the system has one (not on Windows, where a child cannot catch it).

- A suite that judges nothing is red (nothing to judge is a red): a planted suite that asks for no test,
  and one whose checks are lost to a throw it catches itself, each ends with "nothing was judged" and an exit that is not 0. Both are started as testicle starts a suite, through spirit/job's run, with the message channel open: listening for the stop message must not keep a suite that has nothing left to do alive.

## The timed limit

- A suite runs one test at a time; only one test or classification runs at once: handed three tests that each take 200 ms and mark their start and end, each starts only after the one before has ended.

The system keeps track of each test's own time, and once a success time is logged, the limit is derived from it. The engine writes `{testHash: ms}`, by the hash of each test's own body, of a suite's tests that have a best time into a json file named in `SPIRIT_TEST_TIMES`.

- A test with a best time gets 1.5 times it as its limit, but never less than the least limit, 50 ms, the same for every test; nothing more: no number or reason it was written with, no limit set by hand. 1.5 times the measured time is the firm maximum, with no exception. 50 ms because Windows' timer moves in steps of about 16 ms and a pause of the runtime takes a few ms more: a test of 1 ms with a limit of 2 ms would be cut by any of them.
- A test with no best time gets 1 s; never the number or reason it was written with, never a limit set by hand. A longer limit needs the owner's authorization.
- A run past the limit is let finish, so that it is measured, and is red and slow, its row carrying the ms it took; only a run not ended 5 s after it began is cut, red as a hang, and the next test runs. Testicle itself does not write a result red for coming more than 1 s after the one before; it stops a suite silent for 5 s.
- A setup check, one written with `{ setup: true }` beside its limit, is the only exception; a slow setup is red: past its limit it is not cut but runs to its end, red at 0.9, its line and its row saying the ms it needed, and the check after it starts only then, on what it set up. As it starts, the reporter calls spirit.app.testicle.setup, and testicle holds its 5 s silence kill until the setup's row arrives, so a setup of 10 or 29 s completes too and the suite's tests can run. Judged on a planted suite: a setup body of 100 ms against the least limit of 50 is red at 0.9 with its ms and the check after it finds what it made; the same body not marked setup runs on too, red, and the check after it finds what it made.
- A check past its limit is reported once, when its work ends, red and slow, with the time it took. A check cut at 5 s goes on with its work behind the checks after it and is reported once, when that work ends, with the time it really took; if its work has not ended when the suite does, it is reported then, with the time it was cut at. Judged on the planted setup suite: 100 ms of work against its limit of 50 is reported once, with 100 ms or more.
- No test outlasts testicle's silence kill (`spirit/app/testicle/engine/limits`: 5 s): a test, and a wait of `test.waits`, end 100 ms before it, the test red as a hang, and the next test runs; the suite is never stopped for one slow test. Judged on two planted suites started in the background as the tree stands up, their reports filed apart by the fake node: a test handed 1.5 times a best time of 5 s that never answers and one waiting for a world that never comes are both red, each planted run takes 5 s to 10 s, and the test after the first passes. Every planted suite holding a test that never answers is started as the tree stands up, and the checks judging it come last, so the suite does not wait 5 s for it.
- What a test waits for testicle's world is not its own time: `test.waits(promise)` stops its clock until the promise settles, never past the gap above. The world's node is reset when the first test of a run asks for it, about 2 s, and that test would be cut by a best time from a run that found the node clean.
- A test whose body changed has no best time, whatever its title had.
- Judged: past 1.5 times the best time is red, a changed body gets 1 s and not its title's old time, 1.3 times passes, a tiny best time is held to the least limit of 50 ms, and past it is red, a written 30 s and a reason buy nothing over 1.5 times the best, and a test with no best time is red past 1 s whatever it was written with.
- The suite itself gives a result at least every second, as every suite must: every planted slow body and busy loop takes 300 ms or less, and a planted test that never answers runs beside the suite, against a limit of 30 ms or 60 ms that its planted suite is handed as a best time. That a test with no best time gets 1 s is judged on the limit the reporter computes for a body it never timed (`test.limitFor(body)`), not by waiting a second. The planted node answers each report of the five-script suite after 30 ms.

## A row filed under a suite of its own has its own verdict

The classifier runs the browser rules on the page it already loaded and files their rows under the browser runner's name, so testicle does not run them a second time:

- a row run with `opts.suite` is reported under that suite, and a row run without it under the suite file that ran it;
- the suite's verdict for a script, its `suite.set`, is sent per suite: a red row filed under a suite of its own makes that suite's verdict red and leaves the verdict of the suite file that ran it green.

## Results leave as they come

- Before the next test starts, the reporter waits for the first result of a run to land (it binds testicle's branch and connects), and after that gives the process one turn before each test, so a result is on the wire before a test that blocks the process; it never waits on a timer, and a slow node holds a suite back only for that first result.

- Only one check runs at any time: the reporter adds one test row of its own for every script a suite tests, titled *no check starts while another check still runs*, green or red like any test. It is red when one of that script's checks starts while the body of an earlier check of the suite has not yet answered, as when a check cut at the gap goes on running. The suite's own stderr names the check that started and the checks still running.
- No test sleeps on a fixed timer: the reporter adds one test row of its own for every script a suite tests, titled *no test sleeps on a fixed timer: every wait ends when what it waits for comes*, green or red like any test, nothing more. It is red when, during one of that script's tests, a timer of 100 ms or more ran out, whatever its callback (a timer that runs out while the test waits is a sleep), set by test code (a file under a test folder, or under spirit/testicle). A limit cleared when its condition comes never runs out, so it stays green; a timer that runs out after its test has ended counts for nothing. The same holds in a page: the watch of spirit/testicle/testWatch runs in every page the test opens, and after each check the reporter asks every page of the provided Chrome for the timers that fired during it; one of 100 ms or more set by code the test ran in the page, or by a script of a test folder, turns the row red the same way. An `until()` of headLessChrome that runs out of its time, 100 ms or more, during a test is a sleep too: watching a window for something not to happen polls in short steps, so no single timer of it runs out, yet it waits its whole time; `until` tells the reporter through `ranOut(ms)` when it ran out. An `until` whose condition comes stays green. Which wait slept is printed on the suite's own stderr when it is run by hand, never stored.
- No production module loads a file of a test folder: the reporter adds one test row of its own for every script a suite tests, titled *no production module loads a file of a test folder*. Test code is any file with a test folder in its path, and the runners testicle starts (isRunner of spirit/path). The row is red when, during the suite's process, a module that is not test code loads a test-code file, whatever way its path was built; the suite being run is test code too, so its loads and the starter's load of it do not count. In a page the watch of spirit/testicle/testWatch keeps every fetch of a test-folder file with the stack that asked, and after each check the reporter reads it from every page of the provided Chrome; one asked by a production script, not by code the test ran in the page, turns the row red the same way. Which module loaded which file is printed on the suite's own stderr, never stored. Its test plants a production script that loads a helper of its test folder by a path built from pieces, red and naming both files, a page that says a production script fetched a test file, red the same way, and clean ones, green.
- A page that throws turns the check red: after each check the reporter reads the errors every page of the provided Chrome heard during it, from the same watch; one there makes that check red as a throw in node does, its first line printed on the suite's own stderr. Its test plants a page that says it threw, red, and a page that says nothing, green.
- No suite adds a name to the global object or to process (no global name may be left, in the browser, in node or in run://): the reporter adds one more test row of its own for every script a suite tests, titled *the suite adds no name to the global object or to process but spirit*. It is red when, by the end of that script's tests, the global object holds a name a bare node of the same binary does not (read once, before the first test runs, from a worker thread of that binary: a bare script's names exactly, and no process started), other than `spirit`, or `process` holds a name it did not hold when the reporter loaded; each name counts once, for the first script it shows under. So a name put before the reporter loaded is red too. The names are printed on the suite's own stderr, never stored. Its test plants a suite that puts a name in a test, one that puts it before loading the reporter, both red and failing, and a clean one, green.

- At its load, while the global spirit is still the node's, the reporter loads the types of the two verbs it calls, `testicle.result` and `suite.set`: each verb's request and reply type and, through their `members`, every type they name, down the tree. A test that later sets up a page (`runAsPage` leaves a page `window` and its spirit behind) can then no longer make a type such as `fileSelect` ask the page for the type it builds on, which would refuse every report.

## test.wholeLab()

A suite needing the whole lab calls `test.wholeLab()` at its top. Before the first test the reporter sends testicle's verb `suite.whole.lab {suite}` and waits for its answer; a refusal, or no testicle, runs the suite all the same.
