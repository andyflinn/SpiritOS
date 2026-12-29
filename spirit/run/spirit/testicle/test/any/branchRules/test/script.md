# The branch rules module

Its test is `./script.js`; the module is `../script.js`.

Its test plants a tiny script that breaks a rule and one that keeps it, so a module that passes everything is red.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `node`, own `false` (it uses the node its runner hands it, and is red without one; it starts none).
- The planted run is a git tree, since the module reads the tree from git.
- On it, a folder of the old format, its own `<name>.json` naming a `kind` or none, is no branch: the old manifest rule
  (*"its manifest has no kind or operated: the node operates the server"*) judges neither.

## An app's server speaks through spirit/server/app

The remote standard for cgi and server apps is asserted by a general app branch test. Judged on every app folder with a manifest and a server or cgi script, a nested one included:

- its script.js does a spirit require of `spirit/server/app/verbs/script.js`;
- it declares none of `DEBUG`, `listener`, `subscribe`, `unsubscribe`, `remote`, and holds no .json for one;
- none of its node-side scripts publishes to the event stream itself or loads the job report module: what it sends its pages goes through spirit/server/app;
- its cgi script calls `process.exit` only with 2, a bad start: a run leaves through the app server's `leave`, which waits until what it sent has arrived.

A planted cgi app keeping the four is green; one breaking them is red.

No check searches server code for a `request:` or `reply:` beside a handler: the app server accepts no such sample.

## The branch part uses the node its run is handed

Handed a list, the runner runs every part once per script; every check that needs a node uses the same one, and the branch part boots no node of its own.

The rule's own checks run in the suite's process on a real branch, `spirit/bundle`, handed the provided node as it is behind an address that counts what reaches it; the reds come from an altered copy of that one folder. No node is restarted, nothing is planted in its tree, and no runner is run.

- The rule uses the node it is handed: its calls naming `spirit.bundle` reach that address.

## Its contract

### branchRules

Every rule of a branch, judged on each branch folder. A general test beside `spirit.js`, outside every
branch. Run once per branch folder, the folder its argument; given none, every branch:

    node spirit/testicle/run/node/script.js spirit/app/desk

It runs in the runner of its resource, node, which runs every module of that resource.

No app implementing a branch can be added without keeping the branch rules: this test, outside every branch, recognizes a branch folder and asserts every rule about branches. A failure is billed to either `spirit/<name>/` or `spirit/app/<name>/`.

What judges no branch stays with the test of the module it judges: `../client/test/script.js` (the data set, `spirit/client/script.js`) and `./script.js`, its branchFinder part (the finder, on planted folders). An app's description names its icon and label. It uses the node its runner provides, never a live one.

#### Requirements

##### A branch folder, recognized

- **By its folder** (`testModule.js` `branchesOf`): a system branch is `spirit/<name>/` holding `api.js` and `data.js`, `spirit/app/` among them
  (the branch `app`); an app branch is `spirit/app/<name>/` holding its manifest `<name>.json` (a face-only app has no `<name>.js`). A test folder is none.
- **`testModule.js` gives it one entry per branch folder**, and on a blast radius the deepest branch holding the file
  (`spirit/app/desk/server/script.js` is `spirit/app/desk`'s, not `spirit/app`'s). A module in no branch gets none.
- **Every check is named by its branch folder** or a file in it. A folder given that is no branch is red.
- **Only a file of the branch folder itself is judged as its branch**: a file whose own folder is the branch
  folder, or the folder itself; its elements and tests, in folders below, are not judged as the branch again.
- **The tree is every file git keeps and every file not yet added that git does not ignore**, so a new app's branch is
  judged before it is committed.
- Given no folder, it must have found over 20 branches, desk's and fs's among them.

##### Its interface, where it holds an api.js

- **Its verb rules live in its `api.js`**: it loads, and declares each verb as its arguments and their rules.
- **It stands where its branch is found** (the fewest path elements): `spirit.branchPath(<name>)` is its
  `api.js`; and **no other `<name>/api.js` is in the tree** (`spirit/<name>/`, `spirit/app/<name>/`,
  `process/js/<name>/[branch/]`); a duplicate is red.
- **Its verbs and their `.json` files match one to one**, defined arguments included: each verb has its `<verb>.json` beside `api.js`, each `.json` there is a
  verb's, but the branch's own `<name>.json`; each `.json`'s `request` lists every argument with its rule exactly as
  `api.js` writes it (a verb with none may leave it out). There is no one-way check and no hand list of verbs.
- **Every input field validates by its type**: a script that makes input fields (an `<input>` of any type but checkbox, radio,
  button, submit or hidden, or a `<textarea>`) hands as many to `fieldInput.attach` with a `spirit.type.<...>` as it makes,
  and none of its attach calls names anything else.
- **Every argument names its type**: a type identifier is always `spirit.type.*`; there is no `text` type and no unlimited string; flags are booleans. Each argument of `api.js` is
  `spirit.type.<...>`, a trailing `?` making it optional, and its type file `spirit/type/<...>.js` is there.
- **Required on the node it is placed and binds**: a branch's api.js is placed at
  `spirit.required.spirit.<branch-path>.api` and binds the branch. In a process of its own, `spirit.requireScript` of it
  leaves the `api.js` at `spirit.required.<its path>`, and binds every verb it declares on `spirit.<name>`, under the name
  its `functions` gives it if any (`spirit/app/script.js`: `search` is `searchApp`).

##### An app branch's description

- **`<name>.json` names `identity.icon` and `identity.label`** (`AGENT.md`, an app).
- **It has no `kind` or `operated`**: the node operates the server (`./appServer.md`).
- **Its name is no verb of the app branch**: spirit.app holds the branch's verb, search, so no app takes the name of a verb.

##### Its cache, where it holds a data.js

Every branch in the api tree has a client cache manager, and a node process uses the exact same code as the browser for the cache management; only the app server serializes the cache to disk.

- **A branch with an interface has its `data.js`** in its own folder.
- **Its branches are named by it alone**: the names it gives `var` constants (`var ITEMS = 'desk'`); no other file hands a
  path of them to a `spirit.required.spirit.data` reader or writer (`D.get('desk/' + id)`).
- **It touches no file and no browser storage**: no `fs` or `path`, no file read or written, no browser storage.
- **It makes the branch of its folder's name**: branch names match folder names, `<name>` in `spirit/app/<name>`.
  `makeStore('<name>')`, `<name>` its folder's.
- **One contract**: it loads, exports cache rules only as an object, and stands at `spirit.required.spirit.data.<name>` through
  `spirit.required.spirit.data.makeStore`, the name it hands `makeStore`.
- **A branch's watch is called `watch`**; the branch is implied by its containing object: every object its reads hold
  names no member `watch` and more (`watchFile`, `watchApp`, `watchRow` are the names it replaces), and no `watch` takes
  more than the function and the row it narrows to.

##### On a node, where it holds an api.js

The node its runner provides; an app branch switched on first (`app.active`), as its server must run to serve it.

- **The node's api tree holds it**, and **the interface it serves for it is its own `api.js`** (server.js branchDir looks for `spirit/app/<name>/api.js`; appServer.js takes the app folder itself as the branch folder).
- **It serves exactly the verbs its `api.js` declares**, beyond it
  only appServer's `DEBUG` and its `remote` and `listener` on every server. **No FS
  set** among them.
- **Every broken call is refused at the door** (an app's in its own
  process): from its declaration, a raw call over http breaks each verb's arguments three ways, an argument of
  the wrong type, a required one left out, one the verb does not name; each answers a 4xx with a `code`, never a 2xx, a
  5xx, a handler failed, or no answer before the test's limit; no clock of its own ends a wait. A branch that declares no verb has no call to break, and says so.
- **Its `data.js` served at its path** (a branch file is loaded by its path, `data.js` exactly as `api.js`):
  **the node serves it as a script that calls `makeStore`**. No page is opened: a general test runs no browser.

#### What its test must try to break

- A new app, not yet committed, whose branch breaks a rule; a folder given that is no branch.
- An `api.js` that does not load or declares no verbs; one no finder reaches; a second of the name; one not placed at
  `spirit.required.<its path>` on the node, or a verb left unbound.
- A description without its icon or label, with `kind` or `operated`, or an app named as a verb of the app branch.
- A branch named otherwise than its folder (`chatClerver` in `spirit/app/chat/`); a branch with an interface and no `data.js`; a branch's path named outside its manager; a manager keeping its cache on
  disk or in browser storage; a manager without the contract; a watch of another name, or told its branch.
- A branch the node does not serve, serves from another file, serves with a verb more or less, or with an FS set.
- A handler reached by a call its own declaration refuses.
- A manager the node does not serve at its path.
- The AGENTS.md rule judges branches only, a folder with `script.js` and `client/script.js`: a folder of the old format, its
  `<name>.json` alone, is no branch and is not judged. The node part runs on bundle, a trunk branch every node serves, and on
  copies of its one folder with one thing changed.

## The node part on a new-shape branch

The node part judges a branch of `script.js` and `client/script.js` by its `script.js`, under its path in dots as the node keys it: its `script.js`, required on the node, stands at its folder's path with its verbs bound; the interface the node
serves is its `script.js`, word for word; it serves exactly the verbs its `script.js` declares; the shell downloads its
`client/script.js`. The tree holds, the FS set and the broken calls judge it too.

On the real `spirit/bundle` the four checks are green. A copy of its one folder whose `script.js` declares one more
verb, zzpong, the node does not serve: its placing and its verbs are red.

## Both sides of the wire refuse alike

Both sides of the wire validate request arguments with the exact same `<branch>/script.js`, and everything that goes on the wire is type checked.

- **Every garbage call is refused alike by the sender and by the node**: for every verb of every branch the node serves, apps
  switched on among them, the garbage is each argument of a wrong type, each required one left out, one the verb does not
  name, each argument given in turn every kind JSON.parse makes that its type refuses, and arguments that are no object. Each is
  asked of the sender, `spirit.checkArgs` with the verb's rules from the judged tree's own `<branch>/script.js`, in a process of
  the node's own run root, so the keys it knows are the node's; and sent raw to the node over http. Each must be refused by
  both, a 4xx from the node, with the same `code` and the same words (`error`, the sender's `message`). A call the sender
  takes, a verb with an argument no type file judges, or a node that does not name the branch, is red.

#### What its test must try to break

On the real `spirit/bundle`, judged against the provided node, the rule keeps; from a copy of its one folder whose `get`
takes the request `search` takes, the sender's description drifted from the receiver's, it is red.

## One place for a verb's request and reply

Each branch verb's request and reply are validated in one single place, its `<verb>.json`, the format for both sides of the verb.

- **Each verb's `<verb>.json` describes its request and its reply**, every field by a type path; a field holding fields is an
  object of them, a list of rows a list of one such object.
- **No other file holds a copy**: the branch's `script.js` lists its verbs by name, a list of words (a page function's own argument
  check, or a manifest's, is no verb's). The app server accepts no sample beside a handler, so no rule searches server code for one.

#### What its test must try to break

The real `spirit/bundle`, each `<verb>.json` describing the request and the reply and its `script.js` naming its verbs
alone, keeps both; a copy of its one folder with its verbs' arguments in its `script.js` and no reply described breaks both.
