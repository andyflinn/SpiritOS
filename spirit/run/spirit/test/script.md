# spirit.js

`spirit/run/spirit/script.js` (at the run root until goal/G43.18, served at /spirit.js as before), the spirit object. Its red is `./script.js`, which asserts this document section by section.

## The rule

**spirit.js is the only JavaScript client interface to the SpiritOS core.** Every module and every page loads it
first and does everything through it. A module whose first require is not spirit.js goes red
(`spirit/testicle/test/any/moduleRules/script.js`).

## Its role

The one door. It is the only place that tells a page from node, it reaches the node by one post and one get, it puts
the node's branches on itself, and it loads every other component. Everything is a client of the core and gets in
through this file, the node server and the relay server too, for the version, the MIME table, the debug switch and the
default port.

## One instance

There is one spirit object per JavaScript VM. On a page it is `window.spirit`; in node it is the only export of
spirit.js, and every module that requires it gets that same object. Before anything else, spirit.js sets the global;
a global spirit already there is the one it fills. Nothing makes a second object: there is no factory.

Every loaded or required module inserts its own api functions into that one instance: a node branch's `api.js`, run
by spirit.js, becomes `spirit.<branch>`.

## Where it runs

| | |
|---|---|
| `isNode()` | true when loaded by node |
| `isBrowser()` | true on a page: not node, and the global is `window` |
| `isLoopback()` | in a browser: true when the page's host is `127.0.0.1`, `localhost` or `[::1]`, its home node; false on any other host, a face reached through a relay, and in node |

Always in this order: spirit.js is loaded, it tells node from browser, in a browser it tells loopback from not, and
from that it decides what more to fetch. Through a relay, the face shell comes from the relay, and the seal from the
home node once the face is linked. No other line of spirit.js asks where it runs, and no other file is to ask.

## Its node

- **On a page**: the page's own origin, or the face's link to its home node when one is set (`window.spirit.transport`).
- **In node**: `127.0.0.1` and the `PORT` of `spirit/state/environment.json` in the run root spirit.js sits in, read
  when spirit.js is required. The node's server writes that file through `writeEnvironment` of `spirit/server/script.js` (serveCommon's until goal/G49.25) before it
  starts any server process. No port, no node: calls refuse `no-node`, and no default port is guessed.

## One post and one get

Nothing else in spirit.js reaches the node. Two other fetches are the relay's one door, `/spirit` (goal/G43.18, Q22;
goal/G49.25, box v25): the login's `spirit.relay.face.state`, `face.login` and `face.logout`, and the link's
`spirit.relay.face.call`, whole and piece by piece (were `/face/api` and `/face/call`); the fifth is the stream reader's,
by the address it is handed. The red counts five fetches, two of them at `/spirit`, and no `/face/api` or `/face/call` left.

| | |
|---|---|
| `post(verb, args, how)` | sends `{ call: verb, args }` to the node's `/spirit` (goal/G41.15), or on a face through `window.spirit.transport`; answers `{status, text, body}`. With `how.stream` it answers the response itself, read as it comes (the events branch's subscribe); `how.headers` are sent along |
| `get(path)` | fetches a file of the node's run root by its path; answers `{status, type, bytes}` |

Every member function checks its arguments and then calls one of the two.

## The node's branches: `spirit.<branch>.<verb>(args)`

- **args**: one plain object, its keys the arguments the branch's `api.js` declares for that verb, each by its rule
  (below). Left out, it is `{}`.
- **Answers** a promise of the node's reply body.
- **Before it leaves**, every argument is checked: one the verb does not name refuses `no-such-argument`; a missing
  one, or one breaking its rule, `bad-request`. The node checks everything again.
- **A request given as one type** (goal/G49.70, Andy: *"EVERY REQUEST FORMAT IS IDENTIFIED BY A spirit type"*, *"NO REQUEST GOES
  ON A WIRE WITHOUT BEING CHECKED THROUGH <branch>/script.js"*): a verb file whose request is a type's path is checked against
  that type's members, exactly as a list of fields is; a request the check refuses never goes on the wire, the node is asked
  nothing. On a page the types a call names (its request's and its reply's, and the types their members name) are loaded
  before the call is checked, at call time, never while a branch loads; a type not loaded would judge nothing.
- **A refusal from the node** rejects with its code, its own words (its error, else the first line of a plain-text
  answer) and its status.
- A dotted verb is also there in camel case (`line.write` as `lineWrite`). Each branch has the names its own
  `api.js` adds, and no FS set (goal/G43.20; Andy: *"those owner only FS verbs are no longer needed, because not the
  api ID spirit.fs or spirit.api.desk ARE the path to all those files"*): a branch's files are `spirit.fs`'s, by path.

A caller that holds a verb's name in a variable writes `spirit[branch][verb](args)`. There is no `spirit.call`.

## The one loader: `spirit.requireScript(path, key, how)`

The one function that loads every other component: on a page it answers once the file has been fetched and run, on the
node at once (below).

- **path**: a full spirit path from the run folder, '/'-separated, starting `spirit/`. Any other path, one with a leading
  '/', one not starting `spirit/`, or a relative one holding a `.` or `..` step, is refused `bad-request` on the node and
  on a page alike, before anything is loaded or fetched, even when it leads to a script that is there (Andy, goal/G49.75: *"NO RELATIVE FUCKING SCRIPT PATHS ALLOWED IN FUCKING requireScript"*).
- **key**: left out or null for this VM's own node; a peer's public key for that peer's branch (an interface path only).
- **how**: with a key, in node, handed to `spirit.peerPost` as its `how` (below).

| path | in node | on a page |
|---|---|---|
| a component | required from the run root, its `module.exports` | got by `get` and run as a plain script, with no module box, so a file written for both node and a page takes its page branch and puts itself on the page (every shell element does; CodeMirror and its mode files too, goal/G41.7); a stylesheet is put on the page as a style; answers an empty object; `not-found` when it is not there |
| an interface: `spirit/app/<name>/api.js` or `spirit/<name>/api.js` (`spirit.branchPath(name)`) | binds `spirit.<name>` from its node and answers it, asked once by any number of callers at once; `no-interface` for a branch the node lacks, `no-node` with no port | the same |
| an interface with `key` | the peer's branch, through `spirit.peerPost` with `how`; held under the key, not on the instance | the peer's branch, through the home node's `spirit.peer.post` |

**`spirit.required.<path>`** (goal/G43.32; Andy: *"spirit.requireScript() both on the node, AND on the browser should simply
install every script required, at the following point: spirit.required.<path.of.fucking.script>. - no name collisions -
easily checkable if script is already loaded."*): every script required stands at `spirit.required`, its run-root path
one key per folder and its name without `.js` the last (`spirit/relayUrl/script.js` at `spirit.required.spirit.relayUrl`), on
the node and on a page. A script never required has no place there. A file and the folder of its name both stand:
`spirit/app/manager/script.js` at `spirit.required.spirit.app`, with `spirit/app/script.js` under it, though `spirit.js` makes that
first level ahead.

**A peer's branch is made from the caller's own copy** (goal/G43.32; Andy: *"clients don't run code from afar, they
run their own FUCKING copy"*, *"DO IT! WITH CODE FROM THE OWN NODE!"*): `spirit.requireScript(<branch>/api.js, key)` makes the
peer's `spirit.<branch>.<verb>` functions from the caller's own `api.js` of that branch, on its own disc; the peer is
asked only to answer each call, never for its `api.js`, and nothing a peer hands back is run.

**On the node it answers at once** (Andy: *"box that spirit.requireScript() on the node is just a path-translating
wrapper."*): a script's `module.exports`, not a promise, the same answer every time it is asked. A script that could not be loaded
answers its error as a value, `<path> could not be loaded: <reason>`, and that error stands at its place until a reload; a
path requireScript refuses is answered the same way. An interface is bound by asking a node, so its first ask is a promise;
it resolves with the bound interface or with the error, never rejects, and once bound the interface is answered at once.
On a page the same holds: what stands at the place is answered at once, a load under way is the one promise.

On the node, a script already loaded is answered from memory, the disc not asked again (Andy, goal/G49.75: *"ok. make it faster"*): five thousand `requireScript`s of a loaded script take within 100 ms, each the same module.

**A script loads under the spirit object that loads it** (goal/G49.75): while requireScript's node step loads a script, the global spirit object is the one loading it, so a script asking spirit at its top reaches the product even when a suite has set a stand-in global; a script that sets the global itself while it loads keeps what it set. Where a global window stands, as element suites set one, its spirit is the loading one too and is put back after, since type scripts read window.spirit first (cw's find: a suite with a stand-in window had every report refused, the types checking it bound to the stand-in).

**A suite is loaded, never placed** (goal/G49.75, cw's find): a script whose folder is `test` (spirit/path's `isSuite`) is loaded and answered, but stands nowhere on the spirit object, so it is never a key on its subject's exports; node's own cache of loaded files is its only cache, and a failed load of a suite answers its error without standing.

**One load step** (goal/G49.75, Andy: *"in spirit/script.js all product scripts MUST be loaded with requireScript()"*): on the
node, requireScript's step nodeScript is the one place a script file is loaded. It answers what stands at the script's place
on the spirit object, or loads, marks and places it there; the place is the only cache. A branch's interface, a verb's node
half, the file layer, the branch test and verbNamesOf ask that step; the core requires nothing else but node's fs and path.

## Its other members

### `runRoot` (goal/G49.75)

The run folder spirit/script.js stands in, on the node; an empty string on a page. Scripts ask it instead of climbing `..`
from their own folder.

### `peerPost(peer, app, body, how)`

Asks another node and waits for its answer.

- **peer**: the other node's public key, the ID it is reached by.
- **app**: what on that node takes the post. `'call'` is its spirit door, its branches and their verbs (goal/G49.45);
  another word names one app on it.
- **body**: what is asked, a plain object. For `'call'`: `{ call: '<branch>.<verb>', args }`, one shape for every call
  (goal/G49.45, point 5); `spirit.branch` names the branches the caller may reach, `spirit.verb { branch, which }` a
  branch's verbs.
- **how**, all optional: `waitMs`, how long to wait for the answer (30 s by default); `patienceMs`, how long the node
  keeps retrying a busy relay; `kind: 'background'`, a post that may wait behind others. It always posts through this
  VM's own node.
- **Answers** the peer's answer body; `{ ok: false, code: 'not-posted' }` at once for a post the node refused;
  `{ ok: false, code: 'no-answer' }` after `waitMs` of silence. It resolves, never rejects.
- In node: one post of `spirit.peer.post` (goal/G49.26; was `peer.post`), and the answer read off the node's events (`event.subscribe`, a stream through
  `post`), as a server, so it is handed no backlog and marks nothing taken; on a page, the home node's `spirit.peer.post`.
- In a process, `spirit.eventStream.subscribe` opens the stream as a server too (goal/G43.3), so it takes none of the waiting
  lines of its node's owner.

### `check(name, spec, args)`

- **name**: the verb's full name, `'<branch>.<verb>'`, used in the refusal's words.
- **spec**: the verb's declaration, `{ <argument>: '<rule>' }`; `'<rule>?'` makes the argument optional.
- **args**: the arguments, a plain object.
- **Answers** null when they pass, else the refusal (an Error with `code` and `argument`): `no-such-argument`, or
  `bad-request` for a missing argument, a broken rule, args that are no object, or a rule that does not exist.

### `rules`

The names of the rules a declaration may use:

| rule | passes |
|---|---|
| `text` | any string |
| `id` | a non-empty string |
| `flag` | `''` or `'yes'` |
| `number` | a finite number |
| `bool` | true or false |
| `object` | a plain object |
| `list` | an array |
| `key` | a peer's public key, an Ed25519 key in SPKI form, base64 |
| `url` | an http or https address |
| `path` | a path inside the run folder: relative, no drive, no `..` |
| `name`, `description`, `paragraph` | a text by its type, `spirit/type/string/label/script.js`, `description/script.js` or `paragraph/script.js` |

### `outcome(call)`

- **call**: a promise, usually a member call.
- **Answers** `{ status, body }` and never rejects: 200 and the body; 400 for a call the check refused before it left;
  the node's own status for its refusal; 0 when nothing answered.

### `tree()`

No arguments. Answers the node's api as it stands: `{ <branch>: { <verb>: ... } }`, every branch and verb this
caller may call.

### `error(text)`, `formatBytes(bytes, decimals)`, `escapeHtml(text)`

- `error(text)`: says `ERROR: <text>` on the console and answers `{ error: { string: text } }`.
- `formatBytes(bytes, decimals)`: a byte count as a reading, decimals 2 by default: `'0 Bytes'`, `'1 KB'`, `'1.5 KB'`,
  up to TB.
- `escapeHtml(text)`: the text with `& < > " '` escaped for HTML.

### `formatTime(ms)`

goal/G49.70 (Andy: *"new function spirit.formatTime() ordered. all time formatters will switch to that."*; *"anyting below one second should be formatted as ms"*; *"below one second (milliseconds) obviously is an integer"*).

- The one input is milliseconds; a caller holding seconds multiplies by 1000 first.
- Below one second, zero included: whole milliseconds rounded down, `'0 ms'`, `'250 ms'` (for 250.7), `'999 ms'`.
- From one second up: whole seconds rounded down, the two largest units as the uptime tile writes them: `'0m 1s'`, `'3m 20s'`, `'59m 59s'`, `'1h 0m'`, `'2h 5m'`, `'1d 0h'`, `'4d 3h'`; the seconds are dropped from an hour up, the minutes from a day up.
- A negative or a missing number: a dash, the one the monitor tiles show (`'–'`).
- It answers the same in node and on a page. Its tests: `./script.js`, four of them, node and page for the readings and for the dash.

### `isNode()`, `isBrowser()`, `isLoopback()`

No arguments; true or false. The only place anything asks where it runs.

### `VERSION`, `DEFAULT_SPIRIT_PORT`, `MIME_TYPES`, `debug(on)`

The node's and the relay's too, in node and on a page alike:

- `VERSION`: the SpiritOS version, `'0.0.1'`; the relay's status reports it.
- `DEFAULT_SPIRIT_PORT`: 65432, the port a node listens on when it is started without one. spirit.js never guesses its
  own node's port from it (above).
- `MIME_TYPES`: the content type of a file by its extension, `'.js'` to `'application/javascript; charset=utf-8'`.
- `debug(on)`: the process's one debug switch, off at start, in RAM only, never persisted. A boolean sets it; anything
  else only reads it; it answers the state that resulted. The node's, the relay's and every server's `DEBUG` verb set
  this one.

### `events`: `subscribe(handlers)`, `publish(obj)`

The node's events branch, its one dispatcher (Andy, 2026-10-25: "two verbs on events - publish - subscribe", and
"ONE path for everybody to publish events"). spirit.js holds both members itself; binding the branch adds nothing
over them.

- **`subscribe(handlers)`**: the VM's one stream of the node's events, shared by every subscriber. handlers, all
  optional: `onConnection(up)`, `onSnapshot(jobs)` (the jobs as they stand), `onUpdate(job)`, `onDelete(id)`,
  `onPacket(message)`, `onRelayEvent(row)`, `onContactRename(row)`, `onReconnect()`. One that subscribes later is
  handed the jobs as they stand and told the stream is up. It opens once the page has parsed, comes back by itself
  2 s after it ends, and at once after 5 s with nothing in it (readStream, below), and closes when nobody is left. On a
  face it hands the handlers to the face's link (`window.spirit.transport.events`). **Answers** the unsubscribe.
- **`publish(obj)`**, in node: below, with the job.

### `readStream(o)`: the one reader of every stream (goal/G47.1, box v148)

The node's own stream (above) and a face's (shell/boot.js) are both read by it, and nowhere else. `o.open(signal)` answers
the stream's response, or `o.url()` names its address and it is fetched here; `o.lines` reads lines (a face's), else
server-sent events; `o.unit(text)` gets each in order, a promise waited for before the next; `o.any` reads the body
whatever the status (a face's refusal is a line); `o.onUp(again)`, `o.onDown()`; `o.retryMs` the wait after an end (2 s).
Every byte, a beat as well, stamps the time; after 5 s of nothing the stream is cancelled first, said down, and opened
again at once. A unit that throws does not end the reading. **Answers** `{ stop(), again(ms) }`.

### On a page only: `start()`, `ready`

`start()` asks no api (goal/G43.27, Q1; Andy: *"shouldn't it work without making a call, since the elements will trigger
the necessary calls?"*, *"Q1: clear"*). The only branch it calls is node, for `node.card`, and that branch's api is asked
then. `ready` is that promise. It answers the instance, seen so that any branch named on it stands there and binds the
first time it is called. A call to a branch with no interface is refused `no-interface`. `window.spirit` itself stays
the plain instance. The face shell calls `start()` once its link is up, the home page at load.

**An app switched on after the page loaded works with no reload** (section 9): desk, off at load, is switched on from
the page. The Desk element, opened on that same page, asks `desk.items.search` itself and draws.

**No api up front** (goal/G43.27; Andy: *"MAKE SURE spirit.js doesn't load every fucking api upfront!!!!!!!!!!!!!!"*).
The red loads the home page in a real browser (headless Chrome) on the provided node and counts every call to the node's
door (section 9): the page never asks for every branch (`spirit.branch`, or an ask with no branch); a branch's verbs are
asked only when the page calls one of them, and never twice; a branch the page has not touched, required later, costs one
ask then and none on the next. A check that finds nothing to judge is red.

**No file it does not need yet** (goal/G43.27; Andy: *"all, spirit.js still seems to be loading all sorts of shit that it
doesn't need yet."*, *"wsl, I SAID, make sure that spirit.js does NOT load all that shit!!!!!!!!!"*). Every file the page
fetches as it loads, with what asked for it: no file is fetched twice; every script but `spirit.js` and the shell's
`boot.js` is loaded by `spirit.requireScript` when something requires it, none from a list fetched up front; and the home
page opens no app's detail, so none of the detail's files (`appSelector/detail.js`, `appInstaller.js`,
`serverDEBUG.js`, `changeAppIcon.js`, `changeAppLabel.js`, `rowFormSetShell.js`) is fetched.

**An app switched on after the page loaded works, no reload** (goal/G43.27, Q1; Andy: *"shouldn't it work without
making a call, since the elements will trigger the necessary calls?"*, and *"wsl, make sure your reds assert that as
well!"*). On that same page, desk, off at load, is switched on (`app.active`); once its server answers, the Desk element
is opened: it asks `desk.items.search` itself and draws its list, never *"the desk server did not answer"*.

### In node only: `node`, `jobs`, `events.publish`

spirit.js hands out no `spirit.core`: what a server needs is spirit.js's own.

- **`spirit.nodeFacts`**: `{ port, name, key, ownerKey }`. The port is the one read from `environment.json`; the name, key and
  owner key are what the node hands every server it starts as `--node`, all public, `''` when not given.
- **This process's own job**, published to the node by `events.publish` with its own id (`SPIRIT_JOB_ID`), one post each,
  the one path; the node changes the job and every subscriber hears it:

| | takes | does |
|---|---|---|
| `spirit.events.publish(obj)` | a plain object | the object as the job's app, every page hears it; answers true. Over the payload cap it is not sent: the pages hear `{ dropped: { bytes, max } }`, and it answers false |
| `spirit.jobs.start(name)` | the job's name | opens it; a start while one is open refuses `job-open` |
| `spirit.jobs.progress(done, total, text)` | counts and a line | the bar; total 0 means unknown |
| `spirit.jobs.end(result)` | a result, or an Error | closes the job |
| `spirit.jobs.report(patch)`, `log(text)`, `complete(data)`, `fail(error)` | | the job's own state and its three common forms; `no-job` outside a job |

  start, progress and end resolve once the node has them, so awaited calls arrive in order. When the jobs branch is
  bound (`spirit.requireScript('spirit/job/script.js')`), its verbs are added to the same `spirit.jobs`.
- **How a face gets it** (goal/G41.19; Andy: "LOAD IT WITH A FUCKING SCRIPT TAG!"): `face.html` loads it by one tag,
  `<script src="/spirit.js"></script>`, and no other script. The node and the relay serve `face.html` byte for byte as
  it is on disk (`sendFile` of `spirit/server/script.js`, goal/G49.25); no server pastes spirit.js into a page, and
  `inlineSpirit` is nowhere in the one server or the relay's own code (`spirit/relay/server/`, `spirit/relay/processor/`).
- **Started on a page, it loads the cache and no element** (goal/G41.19: no preloading elements): `spirit.required.spirit.data`, and
  nothing else from `shell/`. Whoever draws with a data set loads its row element.

## What the red must try to break

- A second spirit: requiring it again, or after something else set a global spirit; a factory or a `call` on it.
- Anything but `isNode()` and `isBrowser()` asking where it runs; more than one post and one get.
- Every rule, with a good value and a bad one; an unknown argument, a missing one, arguments not an object.
- A branch asked by two callers at once being asked twice; a branch the node lacks.
- No port in `environment.json`: no default guessed.
- A component that is not there, in node and on a page; the same component answering differently in the two.
- A module that requires something before spirit.js.

## The face page

`face.html` holds spirit.js alone, and spirit.js loads the face shell (goal/G43.18, box v29). The face's link to its
home node (the login, `spirit.faceLogin`; the sealed calls through `shell/seal.js`; the stream; the files) is built in
spirit.js itself and set as `spirit.faceLink` and `window.spirit.transport`; `spirit.faceState` says where the page stands,
`{ home, loggedIn, name }`, and `spirit.faceBooted` answers once `boot.js` runs. The red asserts that every call goes
through a `window.spirit.transport` once set, and that on the home node's own page spirit.js gets `shell/boot.js`
alone and `spirit.faceBooted` answers (sections 6 and 6b); a login and the sealed link themselves are not run.

## spirit.js asks FS.path nowhere

goal/G43.27, requirement 6. Its test is a section of `./script.js`: spirit.js read as it is, comments stripped.

A branch file is loaded by its path with `spirit.requireScript`, `data.js` exactly as `api.js` (goal/G47.1, box v182): spirit.js
holds no finder that looks a branch up by its name, and every caller names the file's full path.

### Requirements

- **6.** spirit.js asks `FS.path` nowhere.

## The relay login

goal/G43.18, box v29, *The relay login*. Its test is a section of `./script.js`: the provided node and a real scratch relay, a face on a starred relay (box v29: a face only on one), its real login, and a real Chrome on the face at `<name>.localhost`.

Andy's box: *"The relay serves a logged-out face one plain page, the one-field form, with spirit.js and seal.js only, which make the sealed link home. boot.js, shell.css, face.css and every other part of the shell come from the home node over that link."* and *"The login is spirit.faceLogin, in spirit.js, no app. It holds the relay's own calls, state, login and logout on /face/api, and draws the one field when logged out. shell/login/ and its login.json go."* Since goal/G49.25 those calls are `spirit.relay.face.state`, `face.login` and `face.logout` at the relay's one door, `/spirit`.

### Requirements

- `shell/login/` is gone.
- The relay serves the face its page, `/spirit.js` and `/shell/seal.js`. Logged out or in, it does not itself serve `/shell/boot.js`, `/shell.css`, `/shell/face.css`, `/shell/login/login.js` or `/shell/login/login.json`.
- On the face, `spirit.faceLogin` holds `state`, `login` and `logout`. Logged out, the page shows one field and loads nothing but `spirit.js` and `seal.js` (its favicon and its calls at `/spirit` aside).
- Logged in, the face draws the home node's shell (Contacts on its list), and none of `boot.js`, `shell.css` or `face.css` came as the relay's own file.
- After `spirit.faceLogin.logout()`, the page shows the one field again, and the relay holds the login no more.

## No old format, no old branch shape (goal/G49.38)

Andy: *"eliminate ALL support and documentation for legacy app support"*, *"I'm talking about removing ALL legacy app AND branch
support"*. The branch finder over `api.js` (goal/G43.27) and its duplicate went with it.

- A folder of the old app format, `<name>.json` beside `<name>.js`, `api.js`, `data.js` and `element.js`, is no app to `spirit.isAppPath`;
  a `<name>.json` beside an invalid `manifest.json` makes no app either: the manifest and the folders alone decide.
- A folder of the old branch shape, `api.js` and `data.js` and no `script.js`, planted in the provided node's tree,
  is no branch: the node hands no interface for it.
- `spirit/app/contact/` is an app folder with no api.js.

### goal/G43.20: a branch's path in a process

The box: *"a branch is found as spirit/<name>/api.js or spirit/app/<name>/api.js, a job is named by its route, and nothing
falls back to process/js/<name>"*. In a process, `spirit.branchPath` gives a system branch's own `spirit/<name>/api.js`
(fs), an app's `spirit/app/<name>/api.js` (desk, agent), and no path it gives names `process/js`, a name of no branch's
included.

- A stream with no event for 5 s is reset (box v148): the page reaches the node through a go-between of the test that stops reading what the node sends (the socket open, nothing arriving, on Windows as on Linux), and the page opens a new event.subscribe by itself within 6.5 s; it cancels the silent one first (the old request ended before the new one was sent); and it says the stream is down (onConnection false).

## The stream's auto-verbs on every branch (goal/G47.5)

Andy: *"both: \"publisher\" and \"listener\" belong in spirit/server/app/script.js"*, *"they're both auto-verbs. MUST BE."* Found on his
nodes: his Windows desk delivers to andy-wsl's desk branch by calling its listener, and desk's api.js names none, so the bound
branch had no listener and nothing was sent. A peer's branch bound from demo's api.js, which names none of them:

- has listener, subscribe and unsubscribe, as it has remote;
- a call of its listener goes to the peer as demo.listener.

## spirit.IS_RELAY (goal/G49.25)

The box: *"new global, boolean value spirit.IS_RELAY is set to false inside spirit/script.js"*. In a process that requires
spirit/script.js, and on a page once spirit.js has started, spirit.IS_RELAY is false.

## A branch's and an app's mark (goal/G49.27)

Andy: *"why not tow fucking functions in spirit that anybody can reach ... spirit.isFuckingBranchPath(path) and
spirit.isFuckingAppPath(path) and all exeptions are kept to one sincle script?????"*. The fs cache's writer asks them, the tree handed as has(path) and read(path):

- spirit.isBranchPath(dir, has): a folder holding script.js and client/script.js is a branch; script.js alone, client/script.js alone, or api.js and data.js (the old shape) is not.
- spirit.isAppPath(dir, has, read): a folder <name> holding <name>.json is an app (the old format); a json of another name, or none, is not. A new-style app holds a valid manifest.json and the parts it names (node mount: script.js, server/script.js, client/script.js; shell mount: element/script.js); a part missing, or a manifest.json that is no valid manifest, makes no app.

## A branch asked by its folder (goal/G49.27)

Andy: *"i agree that spirit.requireScript() when requiring a branch, should load also what makes it a branch
<branch-path>/script.js and <branch-path>/client/script.js"*. In node, spirit.requireScript('spirit/net') answers what
spirit/net/script.js answers, and spirit/net/client/script.js is loaded with it; a folder that is no branch (spirit/element)
refuses not-found.

## The asks that say what a caller may reach (goal/G49.45, box v11)

- Point 2b: `spirit.verbs` holds `branch` (no argument) and `verb` (`branch`, `which`); `spirit/branch.json` has an empty
  request and a reply naming `branches`; `spirit/verb.json` a request naming `branch` and `which` and a reply naming
  `verbs`. The old tree reader is `spirit.branch()`, among the helpers in node and on a page.
- Point 5: a peer branch's call goes as a post of kind `'call'`, `{ call: '<branch>.<verb>', args }`.
- Point 4: in the tracked tree no script outside a test folder quotes the word api as a string, but the offer's own field of that name (a list's `name`/`field`, the offer table, a type's members and default); no script or doc names
  the old tree reader, the relay's api verb or the nested list ask; no doc quotes the word as a string; no element list
  takes the option api with a script path; a record of test results (`quotesTitles` of the module rules) is no doc here, since it quotes the titles of the tests that check these words;
  the old search api folder is gone and `search/branch/` holds `list`, `row`, `detail`, `verb`; the relay has no verb
  `api`, nor the relay's old api file; DESK.md sets wait rows as `call=<branch>.<verb>` and names no `api=`. Not judged:
  `andy/`, a root `(draft).md`, ANDYS_RULES_FOR_AGENTS.md (it quotes Andy), and `spirit/word/script.js`, whose word list
  keeps the word free (*"i want api unused and belonging to 3rd party providers"*), and a line naming a provider pairing's
  field of that name, as a column, a selector or the pairing table's field list (goal/G49.47). The scan is red when it finds
  under a hundred scripts.

## A checked field asks the disk once (goal/G49.45)

Andy: *"how is it even possible that code would be loaded more than once into VM, when spirit.requireScript() should
prevent that???"*, *"ALL, FIX THAT SHIT."* The loader asked the disk about a type file before looking at what it had
loaded, on every field check (the relay's post check cost 1.5 ms of processor time).

- After a type has checked a field once, checking another value against it makes no file system call, and a value the
  type refuses is still refused.

## A type's rule is worked out once (goal/G49.46)

The box: "A type's rule is worked out once, the first time its path is met, and kept; no later field of that type goes back to the loader."

- In a process of its own, a value is checked against the label type once. A second check of three more fields of that type hands its path to the loader not at all: neither the loader's slash strip nor its branch-name reading runs on it.
- A value the type refuses is still refused.

## An object type's members, checked by recursion (goal/G49.52)

Andy: *"an object has members, and members have a type which can be another object"*, *"depth limit 4, for now, try and place that value in one place only"*. A type script under spirit/type/object/ holds its members under the one name `members`, written as a verb file writes a request; a member that names another object type by its path is read through that type's own members. The types are planted in a scratch copy of the run root.

- spirit.checkArgs.MAX_DEPTH is 4, the one place the limit stands.
- An object type with an object member inside an object member inside a list takes a right value and refuses a wrong one at the bottom, naming its place whole (v.rows[1].inner.word).
- A member the type does not hold is refused no-such-argument, naming it; one it needs and lacks is refused.
- Four objects nested are taken; a fifth is refused, saying it is too deep and naming its place.
- An answer typed as one object type, a verb file's reply naming one type path, is checked against that type's members as a reply of fields is, its rows too: a right one passes, an unnamed member is refused bad-reply naming its place (reply.ok, reply.items[0].zz), a missing one is refused (goal/G49.70: every verb answers a defined type, and typing it must not switch its check off).
- An answer typed as the empty object, spirit/type/object/script.js, passes empty and is refused with any member; one typed as a plain type, a boolean, is judged by that type's rule.

## The sweep (goal/G49.52)

Andy: *"NO FUCKING GAPS"*, *"only spirit.publish and spirit.subscribe may carry an undefined shape"*. Every verb file of the tree, read from the disc:

- says both its request and its reply (contact get, net fetch and relay faceCall say no reply today);
- holds no field of the open payload type (spirit/type/object/payload) unless it is publish or subscribe;
- publish says id, status, data, logMessage and app, only its data open;
- subscribe, relay stream and faceEvents say a reply that is not empty; fs delete, fs save, job delete, relay faceFeed and faceAnswer say an empty one, as they answer nothing (the relay's upload answers {});
- none of the fifteen files found open today holds the open type any more.

## Subscribe names its branches (goal/G49.52)


## The open fields found today, each as the box says (goal/G49.52)

- net fetch's headers and provider add's and set's secrets are a textMap; job.run's values a textMap and its callback.call a route.
- chat line.receive's and line.write's re say {writer, seq}; debug says its switch {on}; relay faceCall's request is a string type of its own (sealed bytes); openaichat complete's body says the OpenAI request (model, messages).
- Job create, get and cancel give no app and no data back (Andy: only publish and subscribe stay open); publish's request says its data and its app open, as the event gate.

## base26 and jsonPath (goal/G49.69, box v41)

The base26 conversions and `spirit.jsonPath` are functions of the spirit object, not node verbs. `./script.js` judges them; the lines below are what it asserts.

- `spirit.numberToBase26(n)` and `spirit.base26ToNumber(s)` exist. z is 0, a is 1, y is 25, az is 26, aa is 27, bz is 52, azz is 676. The largest safe integer (9007199254740991) is written as an exact computation writes it, and reads back; the last ten safe integers, every power of 26 up to 26 to the 11th with its neighbours, and 1000 numbers from a fixed seed read back exactly.
- A refusal is the answer null (the old numberToBase26 answered null for what it refused): for the number, one beyond the largest safe integer, a negative, a fraction, NaN, Infinity or anything that is not a number; for the string, a leading z (za, zz, zaa), an empty string, a capital, a digit, a space, a dot, anything that is not a string, and a string that reads beyond the largest safe integer or is far too long. z alone is 0.
- The spirit script holds no BigInt.
- `spirit.jsonPath(route)`, asked in a scratch run root with planted json files (it may answer at once or as a promise): a route to a json file answers the file parsed (the real tree's `spirit.bundle.add.json` equals what JSON.parse reads); script.json is the words script and json; each further word is a key of an object, or the id of an item of a list (`list.intro` is the item whose id is intro); a file, key or id that is not there, or a step into a string, fails with the error code not-found; a file that does not parse fails with invalid-json; a route that is no route, or does not start with spirit, answers no value.
- The members test of the instance lists base26ToNumber, jsonPath and numberToBase26.
