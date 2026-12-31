# spirit/testicle/headLessChrome/script.js

The test helpers: a Chrome page driven over its debugging port, and the scratch nodes and relays tests run on. Its own
test: `./script.js`. This spec holds what is required of the nodes and relays it hands out.

## Requirements

`scratchNode` hands out a reset lab node, not a fresh copy, for every test using it. Each hand-out is asked from a child process of its own, as a test asks it, and judged from outside.

- **A lab node:** `scratchNode` hands out a node whose tree lies under the git-ignored `repo://lab/node/`, and no copy of the
  tree is made for it in the temp folder: the lab nodes are made once, not one copy of the tree per test run.
- **Up, DEBUG on:** lab nodes run with DEBUG on.
- **The files under test:** a lab node takes the files under test, the checkout's commit and its uncommitted edits: a
  file the checkout has not committed is in the node it hands out. Asked from a suite that itself runs in a lab node, the node handed out holds that suite's tree, the files a test planted in it too; when the node is handed out at the commit that tree stands at, only the files git reports as changed, new or ignored in the tree's `spirit/run/` are copied over, and those it reports deleted removed, so no walk of the whole tree blocks the suite.
- **Lab's own repo:** the node's tree is a git repo with no github remote, so nothing made in it can
  reach github, and the checkout's branch and HEAD are what they were before the hand-outs: the checkout's own history
  is untouched.
- **Reset before each test:** a file one test left in its node's `spirit/state/` is gone when that node is handed out again:
  lab resets its node before each test (spirit/state/ wiped, node restarted), never the tests.
- **No test of waiting for a lab node**: there is no check that an ask with every node held waits; one run per tree and
  the lab as a stack.
- **A git lock a killed run left behind** is cleaned up by the system: with git's `index.lock` left in lab's repo and no git running, lab
  still hands out a node, and the lock is gone; the same with one left in every free personal node's own repo, never in a node that is running or the node its runner was handed: one is handed
  out, and that node's lock is gone.
- **The relays:** `scratchRelay` hands out one of lab's two relays, under `repo://lab/node/`, and two asked at once by one process are the two
  different relays, so members of one relay can be tested talking to members of the other.

## The helpers a test's own world uses

Every node a test uses is one of lab's, through three helpers:

- **`scratchTree()`**: answers a promise of a lab node (the lab hands nodes out async only, so the asking process keeps its event loop free) reset to the files under test, no node on it yet. Answers `{ root, run, name, release() }`. One call takes one lab node, never more.
- **`startNodeOn(run, port, o)`**: `spirit/server/script.js` started on such a tree's `spirit/run` on the test's port, the child
  answered at once (`o.stdio`, `o.windowsHide` as spawn's). A `run` lab did not hand out to this process is refused.
- **`freeTree(x)`**: what a test did with its scratch root (deleted it) becomes freeing the lab node; nothing is deleted, lab
  resets it for the next test.

`scratchNode(o)` also takes `o.before(run)` (plant before the node starts), `o.start: false` (no node yet), `o.port`, and
answers `start()`, `stop()`, `restart()`, `release()`. Lab itself is `spirit/testicle/labNodes/script.js`, its data in `repo://lab/`: lab's repo `repo://lab/repo/`,
the nodes `repo://lab/node/<name>/`, no lock files, a node started on a lab node noted in
`<name>.pid`, its pid alone; a reset removes even a file whose name passes Windows' old path limit.

The layout of `repo://lab/` itself (labMaster there, no leftovers of the old test folder, `.gitignore`, no test starting
`spirit/server/script.js` itself) is judged by `spirit/testicle/test/any/labRules/script.js` over the whole repository.

## A test-owned publisher: fake event streams

A test-owned publisher streams every scenario to the elements under test; any browser or node test can produce fake event
streams to test how other modules, browser or node, deal with them. A module that listens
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

- until tries at once, then after 1 ms, each gap 1.5 times the last up to 50 ms, so a condition that comes soon is seen soon, and every gap stays below the reporter's 100 ms bar for a sleep, so waiting for a condition that comes is never a sleep; an until that runs out of its time tells the reporter, if one is loaded, through its `ranOut(ms)`, so watching a window for something not to happen is one.

- In a test run every page headLessChrome opens gets the watch of spirit/testicle/testWatch before its first script, so the reporter can judge the page's timers like its own.
- providedPage opens a tab only in the browser a runner provides (SPIRIT_CHROME_PORT) and starts none; with none provided it answers an error at once: general tests start no lab node and no browser. The general rules open their pages with it; chromePage, which starts the shared browser when none is there, is for runners and tests.
- It holds no way to start a browser: there is no sharedChrome, renewChrome or chromePage; providedPage is the one opener. The owner of a run starts the one browser through the browser job; the test hands a node and that browser on.

- providedNode({ servers }) hands the node a runner provides (SPIRIT_MOUNT_BASE), those apps turned on, and starts none; with none provided it answers a node that is not up, with an error, at once. providedNode({ second: true }) hands the world's second node; when the world asks for it, a second node that is down, or never came up, is started again in its lab folder, and if it still cannot come up the error says why. Every suite but the relay suites is scanned for forbidden lab functions.
- The lab nodes are named, never handed out: the world started with --world takes `WORLD` of labNodes (personal1, personal2, relay1, relay2); every other user, a world started inside a lab node's tree too, takes `OTHERS` (personal3 to personal6, and the two relays, which the world lends first); a world started inside a lab node's tree brings up no relays, the run's world holds them; within one process a name in use is not taken twice.
- The world started with --world brings up, beside its node and the one browser, both lab relays: a face relay on the domain localhost, its mail kept by the world, and a plain relay that sends no mail, both owned by a key it makes. providedRelay(kind), kind face (the default) or plain, hands the one asked for and starts none; it reads the relay's base, port, run, relayKey, domain and owner (both keys) from the world through its ask address (relay/info), never from an environment variable, since a relay brought up again has a new port. The face relay's mails() answers every mail it has sent (relay/mail), setFace(key, name, mail) sets a face on it (relay/face), seat(name) seats a new member under that name with a face, logged in, its stream open, and answers its publicKey, privateKey, sid and host (relay/seat), and lines() answers every line the members' streams have carried, each with the member's name (relay/lines); auth is spirit/relayAuth; its stop and release do nothing. With none up it answers a relay that is not up, with an error, at once. The world also brings up a second lab node; providedNode({ second: true }) hands it (base, run, root, port, name), read from the world through its ask address (node/second), and starts none; with none up it answers a node that is not up, with an error. Each time it hands its node to a new run, the world writes its own owner key back into every relay's owner.json, so a suite that made a relay its node's leaves no trace for the next. lendRelays() asks the world to take both relays down and hand their lab trees back (relay/lend); takeRelaysBack() asks it to bring both up again (relay/back) and is answered at once, while the relays start; every other relay door of the world waits until they are up, or down after a lend, before it answers; only the start/stop suite calls them. The world stops its relays when it ends.

- The world started with --world takes a line reset on its input: it stops its node (by the lab pid file, so a node a suite restarted is stopped too), clears spirit/state but identity.json (the key pair) and environment.json (the port), starts the node again on the same address, and answers @@RESET with up and the address.

- The check of a node that does not come back breaks the lab node's .git on purpose. A guard process started beside it holds the original and puts it back when its input closes, so a suite killed in between leaves the lab node whole. The guard is checked on a file of its own in a temp folder: its input closed, the file is as it was.

- labCall(port, verb, args) is temporary: it goes when peerPost reaches LAN nodes. It asks a verb of the node on that port of this machine, posting to it itself, so it needs no testicle running and works in a scratch tree. It sends args as given, so a garbage args reaches the node and is refused there; args left out are sent as {}. It answers { status, body, text }: the node's status, its answer parsed (null when it is no JSON) and the text. When nothing answers, or the port is no port, it answers status 0, body null, text ''. It is how a testicle tool or rule posts to a node: no product script posts to /spirit itself (labCallRules).

- standInOn(node, appId, answers, test) stands an app's server in on the provided node: it writes the stand-in through the planter, switches the app off and on, and waits until a stood verb gives its fixed answer; a stood verb the app does not declare is answered no-such-verb by the node, never by the stand-in, so standInOn stops waiting at that answer and is not up; undo (run by itself at the suite's end) puts the real server back and waits until the app answers again.

- providedNode({ before, servers }): a node handed a set-up step runs it in the testicle-provided tree and does not restart: it waits until the node, having taken the files in live, answers again within 100 ms, then turns the servers on.
- The world does not reset its node between runs. Every run gets the same node process as it stands; a suite sets up at its start the parts of the node it needs and puts back what it changed.
- The world hands its node out on asking: its @@WORLD line gives `ask`, an address a run posts its mark to. Every run that asks gets the same node, the same process, as it stands, after a repair (its app servers turned on, the browser's tabs closed): the next run to ask gets the same node process, not reset and not started again, and it answers. The provided node and page ask by themselves when SPIRIT_WORLD_ASK is set. A node that does not answer when a run asks for it is said on the world's output as one line, @@BROKEN, with the run that asked and the run before it: the check kills the world's node outright and asks.

- A hand-out that fails in any way, a reset given up or a repair that throws, says @@BROKEN with the run that asked and the run before it (and why, when something threw), and the asking run becomes the holder only once it has its answer.
- The run's node, browser and app servers survive every suite from start to end; none of them may crash or hang. The world answers a GET on its `ask` address by comparing what it sees now with what it saw at the last such answer, or right after its last reset, whichever came later, so a suite is judged on what it did itself: the node's process (from its pid note in labNodes), whether it is alive and answers spirit.branch within 3 s; the browser, alive and answering /json/version; and every app server process whose parent is the node (`--app <app>/server/script.js` on its command line; a one-shot run, `--app <app>/cgi/script.js`, ends by design and is not one of them). lifeVerdict(before, seen) is that comparison, and it is checked here on planted processes, no node started: node, browser and apps true when all are the same processes and answer; the node false when it is another process (started again), not alive (died), not answering (hung) or absent; the browser false when dead or not answering; the apps false when one is gone or another process, or when the processes cannot be listed; a new app server breaks nothing.

## Its checks that start or stop a node

The checks of `startNodeOn`, of a node asked from inside a lab node's tree, of two relays asked at once, of `standIn` on a scratch node with the publisher and the node reader on it, of the world's reset and its hand-outs on asking, of the scratch node and Chrome handed on to a child, and of `standInOn` start, stop or switch a node or an app server, so they run in the restart suite, `spirit/testicle/restart/test/script.js`, under this script, with their titles and asserts. No check outside the restart suite starts or stops a node.
