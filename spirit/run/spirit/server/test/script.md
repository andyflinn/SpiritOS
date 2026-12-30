# spirit/server/script.js

The one server: the launcher, which requires spirit.js and starts one server by its
mode, --node (the default), --relay or --app; the helpers it hands out when required;
and the node it starts. Its test, all of it: `./script.js` (one test file per module).

## What its test judges

- No tracked file names an old path: none of the three old core files, none of the four node<Name>.js.
- No file stands at an old path.
- It hands --app to spirit/server/app/script.js, and requires neither the old node server folder nor the old relay server folder.
- --run, standing first with a script after it, starts that script: the server script has loaded spirit/script.js, hands the script its arguments as process.argv (process.argv[1] the script's path, as --app does), and loads it through spirit.requireScript. With no script it stops, naming --run's need; a script spirit.requireScript refuses or cannot find stops it with the words '<script> could not be run: ' and the reason; both exit with a code that is not 0. The run hands over before the server script loads anything of a node, so it writes nothing into the run folder: no spirit/state, no identity. A script so started that asks for spirit/server/script.js gets its whole interface, as any other script does. --run after another word is refused like --app. Every node process but the server script and the console starts this way; spirit/path's startArgs makes the arguments.

Each start runs in the provided node's tree, on its port: the suite stops that node, launches the server with the flags under test, ends it, and starts the node again (a general test starts no lab node; a suite may stop and start the common node). The relay's broken store is planted over the node's own through the planter, its journal files kept aside, and put back before the node starts again.

## One server

spirit/server/script.js is the node and the relay; --app goes to spirit/server/app/script.js. The old node, relay and serveCommon
folders under spirit/server/ hold no script.js. Launched with --relay it sets spirit.IS_RELAY true in the statement right after its
require of spirit/script.js, and no other product script sets it true. Required by another script it hands out every helper serveCommon handed out at f3e398ecb (checked in the restart suite, spirit/testicle/restart/test, as that check spawns the server script). It requires spirit/fs/script.js and
mounts, by a written name, only spirit and spirit.fs. The provided node, restarted with trunk branches planted through the planter, serves spirit.zzLoaded (new
shape) and spirit.zzOld (old shape) unnamed, no spirit.relay although spirit/relay carries the mark, and never a branch's
server/ folder.

The relay branch is served at the one door, with no owner verbs:
spirit/relay/script.js hands out its verbs, its node work in spirit/relay/server/script.js; no product script serves or calls
a route under /spirit/relay/; none names OWNER_VERBS. The member verbs passing the grant gate on a relay is asserted once the
box names them.

No product script serves or calls /face/call, /face/file, /face/stream or /face/api; the server still answers
Caddy at GET /face/allowed; the relay branch hands out exactly its 24 verbs, no faceFile, join and joinConfirm in, no api; no
product script names MEMBER_VERBS. The member bundle at join and leave is asserted once the relay runs at the one door.

Every GET that is no file is an exception with a document of its own (GET routes are the equivalent of /folder/file.ext
paths, with a few exceptions like "/", each explained in a document). A document is a tracked .md under spirit/ whose first
line starts `GET /` and names its addresses. At least one stands; every address the servers' code compares a request's path with
(after `===` or `!==`, in `startsWith`, or as a `PREFIX`, in spirit/server/script.js and the relay's
scripts) is the one door, `/spirit`, or named in exactly one document; every address a document names is in a product script's
code.

A server under systemd moves its unit's memory cap only when it is that unit's main process. A server started inside another's unit, its INVOCATION_ID inherited, leaves that unit's cap alone.

Presence lives at spirit/relay/presence/script.js and spirit/contact/nodePresence/script.js; nothing at the old presence and presenceNode paths, no product script requires them.

## The helpers it hands out

Required, spirit/server/script.js starts nothing and hands these out; they are judged in process, from it.

What the node and the relay both answer HTTP with (NODE-AND-RELAY.md): reading a body, sending a file,
refusing too big or malformed, saying which build this is, and the first-run defaults. In process: a planted res, request stream, server and
socket, a scratch home for what it writes, and process.exit planted where it would stop the process.

- `portFromArgs`, `emailFromArgs`: `--port <n>`/`--port=<n>`, `--email <a>`/`--email=<a>`; null and `''`
  without the flag.
- `verifyStartupCwd`: refuses, exit 1 and a sentence naming the entry, from a folder that is not spirit/run or lacking
  a folder the entry names; a start from spirit/run with only `spirit/` goes on.
- `refuseListenError`: a port in use stops the process naming the port and the next one; any other error stops it too.
- `sendFile`: 200 with the type by extension; 404 for no file and for a path with a NUL, never a crash.
- `readBody`: a character split across chunks arrives whole; past `max` refused at once, 413
  `body-too-large`, the stream destroyed; a caller's own `code` and `message`; `onBytes` hears the running total.
- `readJsonBody`, `bodyBytes`, `useBody`: parsed, `{}` for empty, bad JSON rejects; one promise per request; a declared
  length past `BODY_MAX` refused before reading, and a chunked one by the running total, 413 and the socket destroyed;
  `bodyBytes` 0 before, the count after; what `useBody` sets is the body later readers get.
- `refuseTooBig`, `nodeRefusal`, `parseRequestPath`, `answerClientErrors`: 413 and true past `BODY_MAX`; "not now" with
  `node-not-now`, the status varying and the string never; 400 and null for `/%zz`, `/%` and `/%00`; an
  unparseable request answered 400 in order, a reset only destroyed.
- `clientKeyFor`: from the loopback the last X-Forwarded-For entry; elsewhere the socket address.
- `firstDescription`, `ensureFirstRun`: to the second, UTC; written only into a blank; a relay named
  nothing or `relay` becomes `relay <hostname>`, a name of its own stays (rule/13).
- `writeEnvironment`: the port in spirit/state/environment.json, the folder made.
- `debugFirst` is DEBUG.js's `answer`.

### What its test must try to break

A body joined chunk by chunk (U+FFFD in a signed request); a refused body that goes on being read; a rate-limit key
taken from the first, sender-written X-Forwarded-For entry; a NUL or bad escape that kills the process; a restart that
overwrites a description somebody typed.

## The node it starts

### Requirements

The home page is face.html; there is no run://shell/ and no run://spirit/shell/index.html.

- `GET /` answers 200, as `text/html`, with `spirit/shell/face.html` byte for byte, as it stands on the disc.
- With a `run://index.html` in the node's tree, `GET /` answers it byte for byte, so a user can override face.html, and `/spirit/shell/face.html` still answers
  face.html; with it taken away, `GET /` is face.html again.
- Nothing outside `spirit/` reaches `spirit/state/`, by http paths like `../../spirit/state/...` or any other:
  with `identity.json` there on the disc, each is refused with a 4xx: the address a page under `/media/` naming
  `../../spirit/state/identity.json` makes its browser ask; a raw `/media/zz/../../spirit/state/identity.json`; an encoded
  `/media/%2e%2e/spirit/state/identity.json`.
- Opened in a real Chrome, the page at `/` has the spirit object, `spirit.readyPromise` settles, and it loads face.html's own scripts.

### What it must try to break

- A `/` that still answers the old shell's page, or a page that only looks like the face.
- A `/` whose spirit object never settles.

### The attacker's garbage, at every door

Thrown at every door of a node, its section of `./script.js`. Every server, node and relay, is tested by throwing malformed
paths and malformed, invalid arguments at it; every app server is tested systematically for bad arguments. An app server's
api can be called outside a spirit object, and an attacker trying to crash the servers throws anything at it; the test
imitates that attacker. Passing means the server does not crash or hang.

#### How

- The provided node (`spirit/testicle/headLessChrome/script.js`, providedNode), its app servers turned on at home, every one of the tree, each app folder whose `<name>.json` says `node.mount` true and holds its `<name>.js`, read from the folders and none named in the test,
  by a `face.home` sidecar each (desk, chat; the file server, intrinsic, runs on every node).
  The list names agent too, but agent is an app of `spirit/app/`, started by `active` in its `node.json`, which a
  sidecar does not set. No owner's or agent's own node is touched.
- **Introspect**: each server's own answer says its verbs and the shape of their arguments: the node's own lists, every
  branch (`spirit.branch`, `{ branches }`) and each one's verbs (`spirit.verb`,
  `{ verbs }`), each verb with its request shape from its branch's own `script.js`.
- **Then throw garbage**, raw: over a bare socket, never through `spirit.js`, the request as written.
- It says up front how many asks it will make.

#### What it throws

- **Bad arguments, every verb** (every argument filled with every type JSON.parse can make: string, number, boolean,
  null, object, array; missing or superfluous arguments; every string argument in a few sizes, with bad characters):
  each argument varied alone, the others as the verb's own example: every JSON
  type it is not; for a string argument, strings empty, of one byte, a null byte, a path that climbs, encoded climbs, a
  lone surrogate, control characters, markup, `__proto__`, and long ones up to 3/4 of the payload; the argument left
  out; one argument too many; and arguments that are no object at all.
  - **A verb that acts** (deletes, rotates, stops, sends, writes, runs; known by a word in its name) gets the whole
    garbage too, bad strings, missing and extraneous included, with its real handler, not only garbage that breaks the
    shape, on the provided node restarted, after the reading verbs are judged. Each app's verbs one after the other, four apps
    side by side, twenty calls in flight in all, a plain call after each batch; a node that dies is judged against the
    verb that killed it and restarted. The built-in verbs of one-shot apps (debug, listener, remote, subscribe,
    unsubscribe) are one code for all of them and each call starts a process, so their garbage goes to one one-shot app;
    every app's own verbs get theirs.
- **Pairs, over the wire**, not only against the gate in memory; pairs, not every combination: for every verb of two
  arguments or more, eight kinds an argument can
  be given (a bad string, the five other JSON types, left out, or kept with an extraneous argument beside it), and a set
  of asks in which, for any two of its arguments, every pair of their kinds appears at least once. Made greedily: 64
  asks for two or three arguments, about 124 for five, 153 for twelve.
- **Raw bodies at the node's door**: not JSON, JSON that is no object, a bare string, null, a body cut off half-way, one
  byte past `BODY_MAX`, a Content-Length far past what is sent, nesting 5000 deep, `__proto__` and `constructor` keys and
  calls, no Content-Type, a wrong one, invalid UTF-8, a request line that is not HTTP, a header line with no colon.
- **Malformed paths, GET and POST**: `..`, climbs encoded (`%2e%2e`, `%2f`), a 9000-character path, bad
  percent-encoding (`%`, `%zz`, a cut-off UTF-8 escape), double slashes, climbs into `spirit/state/` (node.json, identity.json) through
  the DEBUG, element and api routes, backslashes toward `relay-state`, `?%`, `#x`, `*`, and a null byte (`%00`), thrown
  last since it may kill the node.

#### What counts as passing

The server does not crash or hang:

- every ask is answered with a status within 10 s; never a 500, a 504, a 5xx that says nothing, or a handler that
  failed. A 502 or 503 that says why (a relay or a peer not reachable from the node) is an answer;
- after every batch of 20 asks, and after every raw request, the node answers a plain call within 3 s;
- the node is still running at the end.

A body cut off, or shorter than it says, may be held by the node until its own time runs out; the node must still
answer everybody else. Each failing verb and each failing raw request is its own check, named by the door.

What it reports without judging (not a crash, so not red): how many asks of garbage were answered
200 by each branch (a lenient check), and the verbs that answer a bad argument 502 or 503 rather than 400.

#### Beside it

- **The relay's door** is spirit/relay/server/test/script.js's, on a scratch relay (spirit/testicle/headLessChrome/script.js,
  scratchRelay).
- **The shared gate in memory**, every permutation thrown at that check directly, is
  `spirit/server/app/test/script.js`'s, not this file's.
- **A server not up judges nothing**: every server it turns on must be in the node's `spirit.branch` answer, before the reading verbs and after
  each restart, or the run is red saying which.
- **The file routes hand out nothing outside what they serve**: the node's file routes refuse `../`, also
  encoded. The climbing addresses above check only that the node answers and lives; one more check reads the answers:
  no climbing address, plain or encoded (`%2e%2e`, `%2f`, `%5c`), brings back the node's identity.json, its node.json
  or the machine's passwd.

#### Reads the cache, never the disc

The node's part of spirit/server/script.js, startNode() between its banners "THE NODE" and "THE RELAY", comments left out,
asks the disc for no file and lists no folder: no existsSync, no readdirSync.

## No owner branch

There is no owner, ownerPost or puppetStream branch and no boxes helper of the garbage folder, none required by a product script;
no product script names peerOwnerPost, puppetDoor, ownerCommandIn or commandMessage. There is no puppetMode branch (no spirit.puppetMode). Stays: relayAuth.loadOwner, which reads
who owns a node from owner.json.

## The peer branch

peerFile, peerRank, postQueue, peer's api.js and data.js at their new paths, none at the old, no product script requiring an
old one; spirit/peer/script.js hands out post and acquire; no product script calls peer.post or peer.acquire by the old name.

## The relay's own under the relay branch

relayConfig is at spirit/relay/configHelper, relayLimits, relayStatus and relayDump at spirit/relay/limits, status,
dump: at the new paths, none at the old, required by no product script; there is no relaySelf folder, each of its files (read from git at
69e84b672) in spirit/relay/; relayAuth, relayRequest and relayUrl stay in the trunk. No relay keeps a store of its own: neither relayStore nor the relay's old store folder script.js stands, and no product script requires either.

## Search's two scripts in their folders

search's string.js and object.js at spirit/search/string/script.js and object/script.js, none at the old paths, required by no product script.

## Both sides check a reply by its `<verb>.json`

Reply types are checked by the same scheme and code on both sides of the wire: one single place for every branch's verb
request and reply validation.

On the planted node, `spirit/zzReply`'s verb `say` is described in `say.json` alone, request `{ word }` and reply `{ said }`, both
words; its node work hands a handler only, answering `{ said: <the word> }`, or `{ said: 12345 }` for the word `bad`.

- A reply `say.json` describes goes out from the node as the handler made it.
- A reply it refuses is not sent: the node answers a refusal with a code.
- A caller of its own (a lab tree, the branch planted alike, its node a stand-in answering as the handler does) takes the good
  reply and refuses the bad one as it arrives.
- The node and the caller refuse the bad reply with the same code and the same words.

## No verb reaches its handler unchecked

No verb reaches its handler without being type-checked first, server side, and refused if not valid.

Through `checkedHandler`, on a verb `say` taking `{ text }` and a verb `link` whose request is one type (contactLink):

- an argument the verb does not name is refused `no-such-argument`, and the handler is not called;
- an argument of the wrong type is refused `bad-request`, and the handler is not called;
- a body that is no JSON object is refused `bad-request`, and the handler is not called;
- a request that fits reaches the handler;
- a request whose verb asks one type is checked against that type's members: one that fits reaches the handler, one that does
  not is refused.

## --no-debug

- Started without `--no-debug`, a node still turns debug on when asked. A node started with `--no-debug` refusing it is checked in the restart suite (spirit/testicle/restart/test), as that check stops the provided node.

An auth verb whose handler throws says what was thrown: the answer keeps the code `store-unavailable` and carries the thrown message in `extra.why`. The test starts a node, makes its provider table refuse an insert with a trigger that raises `zzboom`, adds a provider and finds `zzboom` in the answer's `extra.why`.
