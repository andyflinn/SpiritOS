# spirit/DEBUG/script.js

The DEBUG test routes, for node and relay alike (goal/G41.19). While a server's DEBUG is on, `DEBUG.js` gets the first
shot at every request, and answers its own addresses with what a test needs: a bare page mounting one module, or the
worst arguments a server's api could be sent. Its test is `./script.js`.

Andy, on G41.19:

- *"in DEBUG mode spirit/serverCommon.js does the following: it activates the following, dynamic path system"*
- *"a module repo:/spirit/run/spirit/DEBUG/script.js that serveCommon.js \"requires\"?"*
- *"DEBUG.js gets only loop-back requests, and none with non-loopback headers."*
- *"i want to specify that wsl's element mount tests must be the first user of this DEBUG feature."*

## Requirements

### Its files

- `spirit/run/spirit/DEBUG/script.js`, required by the one server, `spirit/server/script.js` (serveCommon's code since goal/G49.25).
- One generator script per kind of answer, in `spirit/run/spirit/DEBUG/`: `headLessBrowser.js` and
  `garbageArguments.js`. `DEBUG.js` only reads the address and hands it to that script.
- The old shell's mount page is gone: the page is made from the address.
- **No mount files at all** (box v23: *"no manifests at this point, because special cases can be handled by the
  elements own test script"*): no `<module>-headLessBrowser.json` is left in `spirit/run`, the grants panel's included.
- Neither `DEBUG.js` nor its `DEBUG/` folder can be fetched by a browser (the test asks them with DEBUG on).

### The address

`/DEBUG/<path>/<module>/<generatorScript>.<ext>`: the folders between `spirit/run/` and the module, exactly as they are;
the module's name without extension; the generator script's name without `.js`, the extension being the reply's type
(`.html` a page, `.json` data). For example `/DEBUG/spirit/element/workBench/headLessBrowser.html`.

### DEBUG off

- `DEBUG.js` is still handed the request first, and answers nothing, so the address answers exactly what any
  address of no route answers: the same status
  and the same body as the same address under another first folder.

### DEBUG on: what it answers

- **headLessBrowser**, a page: status 200, an HTML type. The most minimal page:
  - no comments;
  - one script tag that loads a file, and it loads `/spirit/script.js`, before any other script;
  - it names the module it mounts (its run path), and mounts that one module alone.
  - What the page does when it runs is judged by the first user, the shell's general rules
    (`spirit/testicle/test/browser/pageRules/script.js`).
- **garbageArguments**, data: status 200, a JSON type, a list. Each entry is a body for the api door as it is, made
  from the verbs and argument shapes the server's api answers. For a module whose api the node serves (the testicle server, turned on in the lab node,
  `/DEBUG/spirit/app/testicle/garbageArguments.json`):
  - at least one entry for every verb of that module's api;
  - every entry that breaks its verb's shape, thrown at the node's api door (`POST /spirit`), is answered with a
    refusal that carries a code: a 4xx status and a `code`, never a 2xx, a 5xx or a "handler failed";
  - every lone bad string, its verb's shape kept whole (goal/G41.30; Andy: *"fill this gap, in this item"*), is a real
    call handed to its handler, which may answer it; its pass is the box's *"the server MUST not CRASH or HANG"*:
    answered, never a 5xx or a "handler failed"; and there must be at least one, or nothing reached a handler;
  - the node still answers its api afterwards.

### The garbage itself (goal/G41.30)

What the generator makes for one verb's request prototype, asked in memory of its `make()` over a stand-in server whose
api is that one verb (five arguments: a string, a number, a boolean, an array and an object). From the box:

- **Every entry breaks the shape, or is a bad string alone**: the gate's exact-key check (appServer.js `matches`)
  refuses it, or it keeps the shape and a string argument carries a bad string, so the gate passes it to the handler.
  No entry is a call a handler could act on with nothing wrong in it.
- **A bad string alone reaches the handler** (Andy, of the bad strings that travelled with an undeclared argument and
  never met a handler: *"fill this gap, in this item"*): for the string argument, an entry keeps the shape (every
  other argument of its declared type, no undeclared argument) and carries, alone, a NUL, a lone surrogate, control
  characters, a quote and a backslash, a path piece `../`, and a string of about 3/4 of the payload.
- *"EVERY ARGUMENT gets tested with EVERY javascript object type"*, the box: *"every type JSON.parse can make: string,
  number, boolean, null, object, array"*: each argument is, in some entry, each of the six.
- *"PLUS: \"missing\" and \"extraneous\""*: each argument is left out in some entry, and some entry carries an argument
  the verb does not declare.
- *"every string argument is supplied in a few sizes, containing bad characters"*: empty, one character, a mid size
  (2 to 1000), and about 3/4 of `PAYLOAD_MAX` (within a tenth of it); and strings containing a NUL, a lone surrogate,
  control characters, a quote and a backslash, and a path piece `../`.
- *"Pairs, not every combination"*: for any two arguments, every pairing of their kinds (the six types and missing)
  meets in at least one entry, for verbs of 2, 3, 4 and 5 arguments. The one pairing left out is both arguments of their
  own type. For five arguments the garbage stays under 200 entries.

### DEBUG on: no generator, then the file itself

Box v20-v23: *"DEBUG.js will, if the generator implied by the URL does NOT exist, will attempt to serve the exact file
implied by the URL, Leaving \"DEBUG/\" out"*, so an element's own test can open several pages of its own,
`./test/<element>-<case>.html`.

- `/DEBUG/spirit/element/workBench/test/script.md` answers 200 with that file as it is.
- Only a file inside a `test/` folder: `/DEBUG/spirit/element/workBench/script.js` (the element's own script) and
  `/DEBUG/spirit/server/script.js`, the one server (goal/G49.25), are refused.
- Refused: no such generator and no such file (`/DEBUG/spirit/element/test/noSuchPage.html`); a test file asked with a
  forwarded-from header.

### DEBUG on: what it refuses

Each is not answered by DEBUG.js, so it answers as an address of no route does (a 4xx), never a page or a list:

- no such module under `spirit/run`;
- a `..` anywhere in the address (sent as it is, not normalised by the client);
- no such generator script, and no such file;
- a request carrying a forwarded-from header (`X-Forwarded-For`, `Forwarded`): Caddy passes a request from the internet
  to a relay from loopback, saying where it came from;
- a request not from loopback: tried on the relay, which listens on every address, by asking it at this machine's own
  non-loopback address. (The node listens on loopback alone, so nothing else can reach it.)

### Node and relay alike

The same answers and refusals on a relay with DEBUG on, judged on its own api's garbage, since a relay serves no app
(goal/G43.18, box v29): its own api's garbage (`/DEBUG/spirit/relay/garbageArguments.json`,
a JSON list), the forwarded-from header and a non-loopback request refused. With DEBUG off the relay answers the
address as no route.

## Its test names

Every section starts with the address it asks, `/DEBUG` left off, or the file it reads (Andy: *"please start the test
descriptions always with the exact URL to the server, without \"/DEBUG\" service"*; box v13: *"EVERY MOTHERFUCKING
TEST NAME in the product three STARTS WITH THE MUTHERCUCKING PATH"*): `/spirit/element/workBench/headLessBrowser.html, the
node, DEBUG on`.

## How it is tried

A lab node reset to the files under test (goal/G47.3), on servers of their own, on free ports: some verbs change or
delete things, so neither Andy's node nor an agent's is touched.

- The node: `spirit/server/script.js`, its DEBUG switched by its own verb, `node.debug { debug: { on } }`.
- The relay: `spirit/server/script.js --relay` (goal/G49.25), the lab's `scratchRelay`, in a process whose spirit object is switched on before the relay loads
  (`spirit.debugLog(true)`): the relay's DEBUG verb is the owner's, by a signed packet, and a scratch relay has no owner.
  A second relay, not switched, is the DEBUG-off case.

## The built-in verbs in the node's list (goal/G49.68)

The garbage is made from the node's list of verbs. In testicle's entries, `DEBUG`, `listener`, `remote` and `subscribe` each come with their arguments (`on`, `json`, `id`, `branch`), read from `spirit/server/app/verbs`.

## Owed, not asserted here

- Throwing the relay's garbage at the relay's own door: its api is reached by a member's signed packet, not a plain
  post, so the throw needs a member of the scratch relay. Its shape is not settled.

## What its test must try to break

- A DEBUG address answered while DEBUG is off.
- A page with a comment, a second script file, or a script before `/spirit/script.js`.
- A `..`, a forwarded-from header, or a request from outside answered.
- A garbage entry that crashes a handler, answers 500, or is accepted.
- An argument never given one of the six types, never left out; no extraneous argument; a string never empty, huge or
  carrying a NUL, a lone surrogate, a control character, a quote, a backslash or ../; a pair of kinds that never meets;
  every combination made where pairs are enough.
- `DEBUG.js` or a generator fetched as a file.
