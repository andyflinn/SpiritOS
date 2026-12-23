# spirit/server/app/script.js

The app server of a node's process (goal/G19.1): it serves a server's verbs on its pipe, publishes its stream to its
pages and subscribers (streamPublisher), and follows another server's stream into its own data set (listener,
the client half). Since goal/G41.12 it is the one stream protocol for every server (box v15, "A better peerPost
stream"); Desk and deskClient move onto it.

## Requirements

### The branch path

- **An app's interface by its id** (goal/G49.19): `appApiPath('spirit.app.<name>')` is `spirit/app/<name>/script.js`, never an
  `api.js`, whatever the folder holds. The old word for a branch is judged in every file by
  `spirit/testicle/test/any/branchWordRules` (goal/G49.39), so the check of a path written with it went.
- **run://process is gone** (goal/G43.20): every server is an app of `spirit/app/`.
- **deskAgent is killed** (Andy, goal/G41.28: *"all, KILL deskAgent!"*): no file names the server.

### Bundles (goal/G41.12)

- **Every delivery is a bundle**: one JSON array of rows in one peerPost to the subscriber's listener.
- **Rows that back up go together**: while one delivery is in flight, the rows published behind it go in as few
  bundles as fit one answer, never one peerPost each.

### The position (goal/G41.12)

- **A subscribe again carries the position the client holds** (the sender's run id and the number of the last row
  it took).
- **The sender's bounded log answers it**: what came after that number, oldest first, with no bootstrap and no
  replacing of the cache. The app server reads no field of a row (goal/G48.8; Andy: *"GET RID OF THAT FUCKING SHIT IN THE
  APPSERVER!"*): a row naming another key in a `to` of its own is handed all the same, in that catch-up and when published
  live, and spirit/server/app/script.js reads no `to` of a row.
- **A number older than the log, or a different run id, means a full push**. The log's size is the publisher's
  `logMax` option (the test uses 5).
- **A full push takes precedence and drops nothing** (goal/G41.15, Andy: "make sure the deskClient doesn't loose
  cached info outside the current goal", Q1: "nothing drops from the cache, unless the api.js from the server says so"):
  a row it carries replaces the one kept; a kept row it leaves out stays; a row never delivered is not invented. The
  same holds for a sender of a new run, after a restart.
- **Its place moves to the push** (the box: "a goal pushed whole takes precedence, and the client's place in the stream
  moves to that push"): once it lands, a subscribe again carries the push's own end (`run`, `n`), and is answered from
  the log, with no second push.
- **A late answer is no drop** (goal/G41.22, Andy: "take the 3 seconds out, appServer.js calls peerPost in the most
  basic way"): a delivery and a subscribe are plain peerPosts, raced against no clock of appServer's own. A subscriber
  answering within the publisher's own wait (`waitMs`) stays subscribed; the rows that piled up meanwhile go in one
  bundle after it. Only an answer of no, or none within that wait, drops it.

### The cache (goal/G41.12)

- **Only a client caches, by one switch**: `serve(verbs, { stream: { cache: true, module } })`, for the branch it follows,
  its `module`, which has a `client/script.js` on this node. Without it no cache file is kept.
- **The node cap, 16 MB, never below 4 MB** (goal/G49.60 issue 5, limits' `CACHE_MAX_NODE`; the page has its own, smaller `CACHE_MAX_PAGE`): no limit of the client's own.
- **Under its state folder**: `spirit/state/<client server>/cache/<remote id>.json` (goal/G43.20), the id in base64url, saved as it
  changes, `{ key, run, n, rows }`.
- **One remote's rows in memory, saved by its id** (goal/G49.39, box v12: *"an app server keeps only that cache, saved as
  cache/<current remote id>.json, reloaded on a remote switch; its per-sender map and sibling copy go"*; Andy: *"WE FUCKING ABANDONED
  IN-MEMORY PER-PEER CACHING."*): switched to a remote and sent a row, the server holds it in its branch's client; switched to a
  second remote, it holds only that remote's rows, the store holding one serving node's; switched back, the first remote's rows come
  back from its file and the second's leave memory; each remote's rows are in the file named by its id, and no file holds a field naming its branch.
- **It keeps every goal the sender sends**, no filtering on the client side, within its limit.
- **A sender whose branch has no folder on this node** (`branchPath` of it resolved from the run root) is not cached.
- **The cache keeps to the 16 MB node cap, and the branch's own client does the shedding** (Andy, Q2: "it sits at the receiving end of
  the stream, it owns the cache"). **A branch with a shed of its own is shed by it**; **one with none loses its oldest rows first**,
  the app server's default. The suite gives the app server it starts a 100 KB cap, and some 140 rows of 1 KB pass it (Andy, 2026-12-23,
  Q42: "yes. the title should not name a number, just 'cache limit observed' or similar."); kept, the file is past a quarter of the cap.
- **Started again, it reads its cache back before it subscribes**, and **a follower reads back what it kept at its start**: red on
  cw's b43c5da1b, where a file is read back only once the remote is heard (its id is the file's name).

### Its fixtures are its own (goal/G47.4)

- **No app of the tree is a fixture** (Andy: *"you make bloody well sure that such stupid hard-coded tests move"*; wsl:
  *"keep there only what is the app server's own, on your planted branch"*). The stream checks follow two branches
  planted in `spirit/app/` for the run and removed after: `zzstream`, a translator filing each row's item by its id
  and no cache rules; `zzshed`, a shed of its own that drops the newest rows. The branch path is judged on `zzstream`;
  "no `branch/` folder is left" over every app folder of the tree, read from the folder. The stateCache part plants
  `zzkept` in its scratch tree as the sender's branch.

### What goes (goal/G41.12)

- The desk's own `bundled()`; deskClient's own `cache.json`. Judged in desk's and deskClient's own tests, not here (goal/G47.4): this test judges the app server. Likewise the desk folder's part of "no DEPENDENCIES"; here, no product code file names it (a test may, to look for it).

### Kept from goal/G41.11

- A subscribe follows the publisher's key and asks its branch to subscribe this server; the first push lands in the
  data set.

### goal/G41.24: no DEPENDENCIES

- Andy, box: *"DEPENDENCIES will be killed, eradicated, from all code where it appears, and from the desk folder
  itself."* No code file, and no json of the desk folder, names DEPENDENCIES or hands `serve()` a dependencies list.

### goal/G43.20: no Bundles.json

- The box: *"spirit/app/desk/deskBundles.json, deskClient/deskClientBundles.json and ...
  are deleted. Bundles stay what they are, rows in node.db, made and changed through auth.bundle."* No app folder holds a
  `<name>Bundles.json`.

## Not asserted yet, and why

- **The client's query of its cache through the branch api.js, and `includeServer`**, and **the client bundling its
  requests**: the box names no verb for them; the build names them, and the verify asserts them.

## The shared gate (asserted, the test's first section)

- **A verb with a check of its own skips the gate**: `route()` asks its `accepts()` alone, so garbage it lets through
  reaches its handler; a verb with none takes no argument and is refused that garbage `no-such-argument` (goal/G49.68).

## Leaving (goal/G49.68)

- `leave` ends the process only once what was published has reached the subscribers.

## What its test must try to break

- A verb with no check of its own taking an argument.
- A branch path written anywhere but `branchPath`, or a `<name>.branch` folder left.
- A delivery that is not an array, or one peerPost per backed-up row.
- A subscribe again answered with a bootstrap, a cache swept by it, missed rows not handed, a row naming another key
  in its `to` left out, or a full push that leaves old rows.
- A cache file missing, misnamed, not read back, kept without the switch or for a sender with no branch folder, or
  past its limit; a branch's own shed passed over, or the default shedding the newest.

## The mount part: moved

The node starting a server from `spirit/app/<name>/` is `./job.js`'s, its mount part (goal/G47.1); the gate going by a registered server's name is `./apiDoor.js`'s.

## The stateCache part: its cache in spirit/state/<name>/cache/

goal/G43.20, its box. Its test, once `./appServer-stateCache.js`, is a section of `./appServer.js`. Andy: *"cache, which is written by spirit/server/app/script.js was ALWAYS supposed to go into
spirit/state/<name>/cache/"*, and *"NO FUCKING RESCUE CODE, MOVE YOUR OWN deskClient cache where it belongs."*

A throwaway follower app planted in a lab node reset to the files under test (goal/G47.3), run as the node runs a server: a stream with
its cache on, following a sender whose branch has a data.js here (`zzkept`, planted beside it). What it kept is read back at its start; then its
`saveCaches` (deskClient's `cache.dump`) writes it again. Never a live node.

### Requirements

- What it kept in `spirit/state/<name>/cache/<id>.json` comes back at its start, and its cache.dump writes
  `spirit/state/<name>/cache/<id>.json` again; no cache file is written in `spirit/state/<name>/` itself.

### What its test must try to break

- The cache read or written in `spirit/state/<name>/` itself (today: red, 3 of 6).
- A rescue that reads or moves the old file.

### The attacker (rule/27)

Each case spoils `cache/` before the follower starts, and it must still start and save:
- a file named for one sender holding another's key: not read;
- only a half-written `<id>.json.tmp`, as a kill leaves it: not read;
- a file that is no JSON, and one of the wrong shape (`rows` no list, `run` a number, `n` negative): nothing read back.
- After all of it `spirit/state/follower/` holds nothing beside `cache/`, `data/`, `node.json` and its socket.

## remote: one server, two modes (goal/G47.5, box v12)

Andy: *"for a always-on server it would always run in one of two modes. by default it runs in server mode."*, *"go"*.
Asked of the one-process server on its pipe, this node SELF, the sibling PUBLISHER (whose branch under its key answers
ping as the sibling):

- The server answers no api tree (goal/G49.45): the bare word `api` is refused 400 bad-request, as any body that is not one
  `{verb: {args}}`.
- remote is an auto-verb: asked with an argument it does not take, it is refused by its argument check, never no-such-verb.
- Called empty by the owner it answers `{ current, items, more }`, current this node in server mode; its list holds this
  node first, each row only a key and a label. A peer asking remote is refused.
- `remote { id: PUBLISHER }` switches to client mode and answers `{ current }` alone, naming that peer; the choice is kept
  in `spirit/state/<appServerName>/remote.json`.
- In client mode the owner's ask goes to the sibling and its answer comes back; a peer's post is refused with a code
  saying it is in client mode; the chosen sibling's publishings still land.
- In client mode a row only the sibling sent, delivered to this server's listener, is published to this node's own
  pages too (box: "the replies and reply stream data are cached as they are now, but also published to its own faces").
- `remote { id: SELF }` switches home: `{ current }` is this node and its own verb answers again.
- deskClient still follows the desk (box: "a red checks that deskClient still follows the desk after the change"):
  deskClient's own test, "it serves its verbs and follows the desk's stream", is that check.
- Publishing (box v12, "only to its own loopback clients and its relay-face, never to the peers subscribed to it"): a
  switch publishes remote, current and the list, to its own pages (the stand-in's event.publish); no delivery to a peer
  subscribed to it carries remote.
- The background check (box v12, "one row per peer that lets this node into this app", "leisurely asks again in the
  background"): the stand-in's contacts are one that lets this node in (its server refuses remote only as owner-only), one whose server loads but refuses it
  (not-granted), and one that stays silent. After an empty call and a wait, the list holds this node and the first alone,
  and remote.json keeps the first and not the refusing one. Loading a peer's interface is not being let in.
- The listen verb is listener (Andy: *"PLEASE call the damn thing jus \"listener\", we won't start using camelCase on
  intrinsic verbs"*): the test's deliveries post listener, and the stand-in's branches answer listener.
- The listener and the publisher's verbs are auto-verbs of every appServer (Andy: *"they're both auto-verbs. MUST BE."*):
  a server with a publisher only (as the desk is) and one with a stream only (as deskClient is), each a child process,
  serve listener, subscribe, unsubscribe and remote, and no streamListener: each verb asked with an argument no verb takes is
  refused by its argument check when served, no-such-verb when not (no api tree since goal/G49.45).

## In client mode it caches its sibling (goal/G47.5)

The box: *"the replies and reply stream data are cached as they are now"*; Andy, 2026-11-21: *"it was ALWAYS obvious the me
that a spirit/server/app/script.js in client mode automatically caches the servers's state the way it always did"*, *"deskClient
produces the EXACT same cache file as your own desk in client-mode"*. A child process: a server with a publisher only, as
the desk is, named for a branch with a folder on this node, switched by its owner to the sibling, which sends it a push and
a row. It keeps them as `spirit/state/<server>/cache/<sibling>.json`, the file a following server keeps, with the sibling's
key, its run, its place and every row it sent.

A subscribe under this node's own key is its pages' (part 2; Andy: *"the node forwards a loopback connect to the as
server as a normal request ... and then, if in client mode stream the cache as normal events to loopback"*, *"it will reach
the app server with the local node's ID"*). The rows of the push it is answered with are published to this node's own pages
(the stand-in's event.publish), and none goes out by peerPost:

- in client mode, after the above, the push is the cache;
- in server mode, a server with a publisher only whose bootstrap holds three rows: the push is its bootstrap.

## Loopback beside owner (goal/G47.5)

Andy: *"the checkmark in the agent-bubble that can only be set via loopback"*; Q8, the shared server code tells a server
loopback beside owner. The test's server answers whoami with what it was told of its caller:

- the owner's call through the loopback door (X-Spirit-Owner and X-Spirit-Loopback) reaches it as owner and loopback;
- the owner's call without the loopback mark reaches it as owner, not loopback.

## Each subscriber's return address, kept (goal/G47.5)

Andy: *"so the \"subscribe\" verb needs to carry a return address."*, *"it probably needs to be stored in the server-apps
node-owned state? spirit/state/<server-app>/clientListeners.json"*, *"go!"*. The file's shape is the builder's:

- a subscribe writes its key and the branch it names to spirit/state/<server>/clientListeners.json;
- an unsubscribe takes its key out.

## In client mode it stays connected (goal/G47.5)

Andy: *"while my server runs in client mode it sould make every effort to stay connected..."*, *"agreed. let's ensure a bit
more stability by reconnecting if the server side goes down for a few minutes..."*. A stand-in sibling, KEY-FLAKY, does not
take its first subscribe and takes every later one:

- switched to it, the server asks it again by itself, within 30 s, until one is taken.

## The five built-in verbs are described once (goal/G49.68)

Andy: *"there can only be one canonical data set for that."*, *"the spirit.server.app will then simply intercept those verbs that it defines, preemptively."*

Planted app servers, started as the node starts one:

- an app declaring `DEBUG`, `listener`, `remote`, `subscribe` or `unsubscribe` does not start, and its error names the verb;
- an app whose script cannot be loaded (it throws, or is not there) does not start: `start` throws the Error `spirit.requireScript` answers, so the process ends with it and a non-zero exit code;
- a verb whose typed reply has a field named `ok` is not served, at start or at the call;
- `DEBUG` with a wrong argument is refused in the words the type check of `spirit/server/app/verbs/debug.json` makes;
- the spirit object, asked `listener`, `remote` or `subscribe` with a wrong argument, refuses in those same words: it holds no rules of its own for them;
- the app server's own code hands no `request` or `reply` sample beside a handler, and takes the five from `spirit/server/app/verbs/script.js`.

## A cgi leaves by itself, with everything sent (goal/G49.68)

Andy: *"even a cgi may publish multiple event when responding to a request, the cgi still needs to exit on its own...."*, *"on the listing cgi app (client mode) the server.app lives in the cgi process and must send cache the received events exactly as an resident server does, and foward the received events to the faces, Exactly like the resident server does."*

A planted cgi runs beside a stand-in node that answers slowly:

- asked a verb that publishes twice, it exits with code 0 on its own, after both have been taken by the node;
- remembering a chosen sibling and pushed a row by it through `listener`, it hands that row to its node before it exits.

## A killed node leaves nothing of its app servers (goal/G49.75)

Andy: *"ASSERT that a killed node leaves no orphaned app server garbage lying around. and do it efficiently"*.

- An app server ends when its node's channel closes, and on its way out it removes the socket file of its door, only if the file is still the one it listens on (same inode), so a newer server's door is never taken.
- The check starts no node (Andy, 2026-12-23, goal/G49.75 Q47, on starting one app server instead of a whole scratch node: *"DID I NOT ANSWER THIS ONE ALREAD MULTIPLE TIMES?????"*; no suite starts a node). A stand-in for the node, a small process, starts the real chat app server through spirit/job/run, as a node does (`spirit/server/script.js --app`, its door and state in a temp folder); once the door listens the stand-in is killed outright (SIGKILL, nothing of it runs after), and the app server, its link to its starter cut, ends and leaves no door file. It waits on what it waits for, never a fixed time; about 0.2 s.
- Not covered: an app server killed outright itself (SIGKILL on the app server, as a lab's whole-tree stop does) runs no exit step, so its door file stays.
