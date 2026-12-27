# spirit/testicle/headLessChrome/script.js

The test helpers: a Chrome page driven over its debugging port, and the scratch nodes and relays tests run on. Its own
test: `./script.js`. This spec holds what goal/G47.3 requires of the nodes and relays it hands out.

## Requirements (goal/G47.3, "Redraw the lab environment")

The box: *"the move: headLessChrome.js scratchNode hands out a reset lab node instead of a fresh copy, so every test using it
moves at once"*. Each hand-out is asked from a child process of its own, as a test asks it, and judged from outside.

- **A lab node:** `scratchNode` hands out a node whose tree lies under the git-ignored `repo://lab/node/`, and no copy of the
  tree is made for it in the temp folder (*"the lab nodes made once, instead of one copy of the tree per test run"*).
- **Up, DEBUG on:** *"lab nodes run with DEBUG on, as scratch nodes do today"*.
- **The files under test:** *"a lab node takes the files under test: the checkout's commit and its uncommitted edits"*: a
  file the checkout has not committed is in the node it hands out. Asked from a suite that itself runs in a lab node, the node handed out holds that suite's tree, the files a test planted in it too (goal/G47.1); when the node is handed out at the commit that tree stands at, only the files git reports as changed, new or ignored in the tree's `spirit/run/` are copied over, and those it reports deleted removed, so no walk of the whole tree blocks the suite (goal/G49.75: on Andy's Windows node that walk held each relay hand-out about 4 s, one after the other).
- **Lab's own repo:** the node's tree is a git repo with no github remote (*"no github remote, so nothing made in it can
  reach github"*), and the checkout's branch and HEAD are what they were before the hand-outs (*"the checkout's own history
  is untouched"*).
- **Reset before each test:** a file one test left in its node's `spirit/state/` is gone when that node is handed out again
  (*"lab resets its node before each test (spirit/state/ wiped, node restarted), never the tests"*).
- **No test of waiting for a lab node** (goal/G47.1, Andy: *"get rid of shit like tat."*): the check that an ask with every
  node held waits held the old design, tests holding nodes side by side; one run per tree and the lab as a stack replace it.
- **A git lock a killed run left behind** (goal/G47.1, Andy: *"the issue of not cleaning up git locks after aborted failed
  tests needs fixing in the system with verification"*): with git's `index.lock` left in lab's repo and no git running, lab
  still hands out a node, and the lock is gone; the same with one left in every free personal node's own repo, never in one another run holds or the node its runner was handed (a lock there broke testicle's world on Windows, the world's node failing its reset): one is handed
  out, and that node's lock is gone.
- **The relays:** `scratchRelay` hands out one of lab's two relays, under `repo://lab/node/`, and two asked at once are the two
  different relays (Andy: *"i specifically wanted two of them so that we can test members of one relay talking to members of
  another."*).

## The helpers a test's own world uses (goal/G47.3, the build)

Tests that made their world in plain functions, copying the tree and starting `spirit/server/script.js` themselves, moved onto lab
with three helpers, so every node a test uses is one of lab's:

- **`scratchTree()`**: answers a promise of a lab node (the lab hands nodes out async only, so the asking process keeps its event loop free) reset to the files under test, no node on it yet, handed out without a promise (it waits
  by blocking while every node is taken). Answers `{ root, run, name, release() }`. One call takes one lab node, never more.
- **`startNodeOn(run, port, o)`**: `spirit/server/script.js` started on such a tree's `spirit/run` on the test's port, the child
  answered at once (`o.stdio`, `o.windowsHide` as spawn's). A `run` lab did not hand out to this process is refused.
- **`freeTree(x)`**: what a test did with its scratch root (deleted it) becomes freeing the lab node; nothing is deleted, lab
  resets it for the next test.

`scratchNode(o)` also takes `o.before(run)` (plant before the node starts), `o.start: false` (no node yet), `o.port`, and
answers `start()`, `stop()`, `restart()`, `release()`. Lab itself is `spirit/testicle/labNodes/script.js` (`repo://lab/labNodes.js` before goal/G49.27), its data in `repo://lab/`: lab's repo `repo://lab/repo/`,
the nodes `repo://lab/node/<name>/`, their locks `<name>.lock` (the holder's pid), a node a holder started noted in
`<name>.pid`; a reset removes even a file whose name passes Windows' old path limit.

The layout of `repo://lab/` itself (labMaster moved there, the old test folder's leftovers gone, `.gitignore`, no test starting
`spirit/server/script.js` itself) is judged by `spirit/testicle/test/any/labRules/script.js` over the whole repository.

## A test-owned publisher: fake event streams (goal/G49.40)

Andy: *"a test-owner publisher streams every scenario to browser elements you want tested"*, then *"any browser or node module
should be able to produce fake event streams to test how other modules, browser or node, deal with them."* A module that listens
to the node's stream is judged on what the stream brings, never on a real server made to do real work so that it streams
something. Any node-side test reaches these two through `spirit.requireScript('spirit/testicle/headLessChrome/script.js')`; no node
verb and no product code is added, the events go through the node's one publish, `spirit.publish`.

- **`standIn(run, appId, answers)`**: in a scratch tree, before its node starts (`scratchNode`'s `o.before`), the app's
  `server/script.js` becomes a stand-in that serves each verb named in `answers` with that fixed answer and publishes nothing. The
  app's job (`spirit.app.<name>`, switched on by `scratchNode`'s `o.servers`) then stands with the module its client listens for,
  and nothing but the test publishes on it. Answers the file written.
- **`publisher(node, appId)`** → `{ send(app, data), play(steps) }`: `send` publishes one event on the app's job, `app` as the
  job's object (what the real server publishes), `data` as its kept data (what a page that connects later is handed), and answers
  true once the node took it; `play(steps)` sends `[{ app, data?, landed?, ms? }]` one by one, each waited for until its
  `landed()` answers true (or `ms`, by default `WAIT`, passes) before the next, and answers each step's landed, in order.

**In a browser test:** the element on a page of the scratch node hears every event through the page's one stream; the test's
`landed` reads the page (`spirit/element/statusBox/test/script.js` is the first: testicle's server stood in, each status scenario
played, the box judged after each). **In a node test:** a node module under test subscribes to the node's stream
(`spirit.subscribe`, as a process of the node) and hears the same events; the test's `landed` asks the module.

Judged here: a stood-in server answers its fixed answer; `play` lands each step on the app's job, in order, before the next is
sent; a node reader on `spirit.subscribe` hears what `send` published, on the app's job.

- until polls every 50 ms, below the reporter's 100 ms bar for a sleep (goal/G49.70), so waiting for a condition that comes is never a sleep; an until that runs out of its time tells the reporter, if one is loaded, through its `ranOut(ms)` (goal/G49.75), so watching a window for something not to happen is one.

- providedPage opens a tab only in the browser a runner provides (SPIRIT_CHROME_PORT) and starts none; with none provided it answers an error at once (goal/G49.70, Andy: *"general tests are not allowed to start lab nodes or browsers"*). The general rules open their pages with it; chromePage, which starts the shared browser when none is there, is for runners and tests.
- It holds no way to start a browser (goal/G49.70, Andy: *"so whater your lab interface is, take out functions that could provide more browsers"*): sharedChrome, renewChrome and chromePage are gone; providedPage is the one opener. The owner of a run starts the one browser through the browser job; the test hands a node and that browser on, and the tests that watched a Chrome of the test's own die with it are gone with it.

- providedNode({ servers }) hands the node a runner provides (SPIRIT_MOUNT_BASE), those apps turned on, and starts none; with none provided it answers a node that is not up, with an error, at once (goal/G49.70, Andy: *"all suites except the relay suites are scanned for forbidden labFunctions"*).

- The world started with --world takes a line reset on its input: it stops its node (by the lab pid file, so a node a suite restarted is stopped too), clears spirit/state but identity.json (the key pair) and environment.json (the port), starts the node again on the same address, and answers @@RESET with up and the address (goal/G49.70, Andy: *"after a suite most of spirit.state (except the key pairs) must be cleared"*).

- The check of a node that does not come back breaks the lab node's .git on purpose. A guard process started beside it holds the original and puts it back when its input closes, so a suite killed in between leaves the lab node whole (goal/G49.75; cw: a killed suite left personal5 broken, and every later reset of it failed). The guard is checked on a file of its own in a temp folder: its input closed, the file is as it was.

- labCall(port, verb, args) is TEMPORARY (goal/G49.75; it goes when peerPost reaches LAN nodes). It asks a verb of the node on that port of this machine, posting to it itself, so it needs no testicle running and works in a scratch tree. It sends args as given, so a garbage args reaches the node and is refused there; args left out are sent as {}. It answers { status, body, text }: the node's status, its answer parsed (null when it is no JSON) and the text. When nothing answers, or the port is no port, it answers status 0, body null, text ''. It is how a testicle tool or rule posts to a node: no product script posts to /spirit itself (labCallRules).

- standInOn(node, appId, answers, test) stands an app's server in on the provided node: it writes the stand-in through the planter, switches the app off and on, and waits until a stood verb gives its fixed answer; undo (run by itself at the suite's end) puts the real server back and waits until the app answers again (goal/G49.70, Andy: *"a suite also may fucking cleanup after itself"*).

- providedNode({ before, servers }): a node handed a set-up step runs it in the testicle-provided tree and does not restart: it waits until the node, having taken the files in live, answers again within 100 ms, then turns the servers on (Andy, 2026-12-23, Q59: *"yes"* to the helper no longer restarting the testicle-provided node after a suite's set-up files).
- The world does not reset its node between runs (goal/G49.75; Andy, 2026-12-23: *"decision: a suite ensures that those parts it needs in a node are clean enough before it runs"*, *"that's the optimization"*). Every run gets the same node process as it stands; a suite sets up at its start the parts of the node it needs and puts back what it changed.
- The world hands its node out on asking (goal/G49.70): its @@WORLD line gives `ask`, an address a run posts its mark to. Every run that asks gets the same node, the same process, as it stands, after a repair (its app servers turned on, the browser's tabs closed): the next run to ask gets the same node process, not reset and not started again, and it answers. The provided node and page ask by themselves when SPIRIT_WORLD_ASK is set. A node that does not answer when a run asks for it is said on the world's output as one line, @@BROKEN, with the run that asked and the run before it: the check kills the world's node outright and asks.

- A hand-out that fails in any way, a reset given up or a repair that throws, says @@BROKEN with the run that asked and the run before it (and why, when something threw), and the asking run becomes the holder only once it has its answer (goal/G49.75: a repair that threw answered up false with no @@BROKEN, and testicle never learnt the world was broken).
- The run's node, browser and app servers survive every suite (goal/G49.75; Andy, 2026-12-22: *"ASSERT THAT THE ONE NODE AND ONE BROWSER SURVIVE EVERY FUCKING TEST RUN FROM START TO END. ASSERT THIS FOR APP SERVERS, TOO. NONE OF THEM IS ALLOWED TO CRASH OR HANG."*). The world answers a GET on its `ask` address by comparing what it sees now with what it saw at the last such answer, or right after its last reset, whichever came later, so a suite is judged on what it did itself: the node's process (from its pid note in labNodes), whether it is alive and answers spirit.branch within 3 s; the browser, alive and answering /json/version; and every app server process whose parent is the node (`--app <app>/server/script.js` on its command line; a one-shot run, `--app <app>/cgi/script.js`, ends by design and is not one of them). lifeVerdict(before, seen) is that comparison, and it is checked here on planted processes, no node started: node, browser and apps true when all are the same processes and answer; the node false when it is another process (started again), not alive (died), not answering (hung) or absent; the browser false when dead or not answering; the apps false when one is gone or another process, or when the processes cannot be listed; a new app server breaks nothing.

## Its checks that start or stop a node (goal/G49.75)

The checks of `startNodeOn`, of a node asked from inside a lab node's tree, of two relays asked at once, of `standIn` on a scratch node with the publisher and the node reader on it, of the world's reset and its hand-outs on asking, of the scratch node and Chrome handed on to a child, and of `standInOn` start, stop or switch a node or an app server, so they run in the restart suite, `spirit/testicle/restart/test/script.js`, under this script, titles and asserts as they were (Andy, 2026-12-25: *"IT IS START/STOP TESTS (NOT SUITES) THAT SHOULD BE MOVED THERE"*; 2026-12-27: *"no motherfucking start/stop nodes outslide of the start/stop siote"*).
