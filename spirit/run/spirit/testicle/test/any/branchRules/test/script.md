# The branch rules module

goal/G49.27, step 2a. Its test is `./script.js`; the module is `../script.js`, the part `branchRules` of the old -general runner of spirit/test/ moved into a rule module.

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `node`, own `false` (it uses the node its runner hands it, and is red without one; it starts none).
- The planted run is a git tree, since the module reads the tree from git.
- On it, a folder of the old format, its own `<name>.json` naming a `kind` or none, is no branch: the old manifest rule
  (*"its manifest has no kind or operated: the node operates the server"*) judges neither (goal/G49.38).

## An app's server speaks through spirit/server/app (goal/G49.68)

Andy: *"a general app branch test for servers must assert that a <app-branch>/script.js does a spirit require of that pecise module."*, *"make sure that this remote standard for cgi and server apps is asserted."*

Judged on every app folder with a manifest and a server or cgi script, a nested one included:

- its script.js does a spirit require of `spirit/server/app/verbs/script.js`;
- it declares none of `DEBUG`, `listener`, `subscribe`, `unsubscribe`, `remote`, and holds no .json for one;
- none of its node-side scripts publishes to the event stream itself or loads the job report module: what it sends its pages goes through spirit/server/app;
- its cgi script calls `process.exit` only with 2, a bad start: a run leaves through the app server's `leave`, which waits until what it sent has arrived.

A planted cgi app keeping the four is green; one breaking them is red.

The check that searched server code for a `request:` or `reply:` beside a handler is gone: the app server accepts no such sample.

## The branch part uses the node its run is handed

goal/G47.1; folded here from the old spirit-sibling-general test of spirit/test (goal/G49.27: one test file per module). It runs the runner, the old -general runner of spirit/test/, and stands here because the part being run is this module's. Andy: *"are the tests not ordered in the general test so that all tests requiring a scratch node can use the same one?"*, then *"fix it, with red and code"*. Handed a list, the runner runs every part once a script; its branch part booted a node of its own for each.

The runner is run on `spirit/bundle/script.js` and `spirit/zznewshape/script.js`, handed a node as testicle hands one (`SPIRIT_MOUNT_BASE`, `SPIRIT_MOUNT_RUN`): an address in front of the provided node that counts what reaches it; `spirit/zznewshape/` is planted in that node's tree with the planter, the node restarted to serve it, and at the end the tree is put back and the node restarted again (goal/G49.70).

- The node handed to each script's run is up.
- Each script uses the node it is handed, so calls naming `spirit.bundle` and calls naming `spirit.zznewshape` both reach it.

## Its contract, as the old runner's spec said it (moved here, goal/G49.27, step 3: the runners of spirit/testicle/run/ have no part of their own)

### branchRules (was script-sibling-branchRules.js)

Every rule of a branch, judged on each branch folder (goal/G43.32). A general test beside `spirit.js`, outside every
branch. Run once per branch folder, the folder its argument; given none, every branch:

    node spirit/testicle/run/node/script.js spirit/app/desk

(Today the runner of its resource, node, which runs every module of that resource; the old script-sibling-branchRules.js
was folded into the one general test in goal/G47.1, box v94.)

Andy: *"make sure nobody can add an app implementing a branch, without adhering to the rules, this means that a test
outside of each branch must assert this."*, *"such a general test must therefore "recognize" a branch folder, and assert
all rulers relating to branches."*, *"would that not actually be a general test script-sibling-branchRules?"*, and to Q7:
*"branch test only needs to associate a failure with either spirit/<name>/ or spirit/app/<name>/"*.

It took in, per branch, the branch rules of five tests (Q6: *"absolutely, AND MAKE SURE NO TEST GETS LOST."*):
`spirit-branchFinder.js`, `data-caches.js`, `apiDoor-branchGate.js`, `server-appBranch.js`,
`introSpector-branchVerbs.js`. What judges no branch stayed with the test of the module it judges: `../client/test/script.js`, once `./data-caches.js`
(the data set, `spirit/client/script.js`) and `./script.js`, its branchFinder part (the finder, on planted folders); the other three are
gone. From `./app.js`: that an app's description names its icon and label. The node its runner provides (goal/G49.70); never a live one.

#### Requirements

##### A branch folder, recognized

- **By its folder** (`testModule.js` `branchesOf`; Andy: *"app-branches are easily identified using the patterns:
  spirit/app/<name>/<name>.js, spirit/app/<name>/<name>.json"*, *"and system branches by: spirit.<name>.api.js &&
  spirit.<name>.data.js"*): a system branch is `spirit/<name>/` holding `api.js` and `data.js`, `spirit/app/` among them
  (the branch `app`); an app branch is `spirit/app/<name>/` holding its manifest `<name>.json` (since goal/G43.32: rule 2; rule 4 left a face-only app no `<name>.js`). A test folder is none.
- **`testModule.js` gives it one entry per branch folder**, and on a blast radius the deepest branch holding the file
  (`spirit/app/desk/server/script.js` is `spirit/app/desk`'s, not `spirit/app`'s). A module in no branch gets none.
- **Every check is named by its branch folder** or a file in it. A folder given that is no branch is red.
- **Only a file of the branch folder itself is judged as its branch** (goal/G47.4; Andy: *"if (folder is a branch folder)
  { run those tests here}"*, *"better-organized general tests will run faster"*): a file whose own folder is the branch
  folder, or the folder itself; its elements and tests, in folders below, are not judged as the branch again.
- **The tree is every file git keeps and every file not yet added that git does not ignore**, so a new app's branch is
  judged before it is committed.
- Given no folder, it must have found over 20 branches, desk's and fs's among them.

##### Its interface, where it holds an api.js

- **Its verb rules live in its `api.js`** (decided 7): it loads, and declares each verb as its arguments and their rules.
- **It stands where its branch is found** (goal/G43.27, the fewest path elements): `spirit.branchPath(<name>)` is its
  `api.js`; and **no other `<name>/api.js` is in the tree** (`spirit/<name>/`, `spirit/app/<name>/`,
  `process/js/<name>/[branch/]`; Andy: *"duplicate <name>/api.js raise a red."*).
- **Its verbs and their `.json` files match one to one** (goal/G47.4; Andy: *"api.js and <verb>.json files match
  precisely"*, *"including defined arguments"*): each verb has its `<verb>.json` beside `api.js`, each `.json` there is a
  verb's, but the branch's own `<name>.json`; each `.json`'s `request` lists every argument with its rule exactly as
  `api.js` writes it (a verb with none may leave it out). It replaces the apps' one-way check and every hand list of verbs.
- **Every input field validates by its type** (goal/G48.4, box v22: *"ever input field in every element must validate the
  input with the new type checks."*): a script that makes input fields (an `<input>` of any type but checkbox, radio,
  button, submit or hidden, or a `<textarea>`) hands as many to `fieldInput.attach` with a `spirit.type.<...>` as it makes,
  and none of its attach calls names anything else.
- **Every argument names its type** (goal/G48.4; the box: *"a type identifier is ALWAYS spirit.type.*"*, *"\"text\" dies.
  unlimited strings are forbidden in SpiritOS."*, *"\"flags\" must be booleans"*): each argument of `api.js` is
  `spirit.type.<...>`, a trailing `?` making it optional, and its type file `spirit/type/<...>.js` is there.
- **Required on the node it is placed and binds** (decided 8: *"A branch's api.js is placed at
  spirit.required.spirit.<branch-path>.api and also binds the branch."*): in a process of its own, `spirit.requireScript` of it
  leaves the `api.js` at `spirit.required.<its path>`, and binds every verb it declares on `spirit.<name>`, under the name
  its `functions` gives it if any (`spirit/app/script.js`: `search` is `searchApp`).

##### An app branch's description

- **`<name>.json` names `identity.icon` and `identity.label`** (`AGENT.md`, an app: *"each described by its own
  <name>/<name>.json"*; Andy, box: *"containing identity:icon and identity:label"*).
- **It has no `kind` or `operated`**: the node operates the server (`./appServer.md`).
- **Its name is no verb of the app branch** (Andy, box: *"spirit.app also holds the branch's verb, search, so no app may
  take the name of a verb."*).

##### Its cache, where it holds a data.js

Andy, on G41.28: *"WSL, make sure you assert that every branch in the api tree HAS a clientCacheManager, AND the a
node.js Process like DeskClient uses the Exact same code as the browser for the cache management. The only difference
is the appServer serializes the cache to disk."*

- **A branch with an interface has its `data.js`** in its own folder.
- **Its branches are named by it alone**: the names it gives `var` constants (`var ITEMS = 'desk'`); no other file hands a
  path of them to a `spirit.required.spirit.data` reader or writer (`D.get('desk/' + id)`).
- **It touches no file and no browser storage**: no `fs` or `path`, no file read or written, no browser storage.
- **It makes the branch of its folder's name** (goal/G43.31; Andy: *"The BRANCH name (FUCK THE TERM "Branch"!!!!!!!!!!!!) is
  motherfucking <name> in spirit/app/<name>...."*, *"make sure, IN THIS ITEM that branch names MATCH folder names"*):
  `makeStore('<name>')`, `<name>` its folder's (from `./script-sibling-generalRules.js`).
- **One contract**: it loads, exports cache rules only as an object, and stands at `spirit.required.spirit.data.<name>` through
  `spirit.required.spirit.data.makeStore`, the name it hands `makeStore`.
- **A branch's watch is called `watch`** (Andy: *"that's a decision: a BRANCHE's what is called "watch""*, *"the branch is
  already implied in it's containing object."*, *"wsl, assert this in a test for branches."*): every object its reads hold
  names no member `watch` and more (`watchFile`, `watchApp`, `watchRow` are the names it replaces), and no `watch` takes
  more than the function and the row it narrows to.

##### On a node, where it holds an api.js

The node its runner provides (goal/G49.70); an app branch switched on first (`app.active`), as its server must run to serve it.

- **The node's api tree holds it**, and **the interface it serves for it is its own `api.js`** (goal/G43.27, requirement 2:
  server.js branchDir looks for `spirit/app/<name>/api.js`; appServer.js takes the app folder itself as the branch folder).
- **It serves exactly the verbs its `api.js` declares** (goal/G43.20; Andy: *"IN THIS ONE, OR WE'LL NEVER GET FUCKING
  DONE."*, *"WSL, NOTE AND ASSERT THIS IN YOUR TESTS, IN THE PROPER PLACE, DILIGENTLY WITHOUT FUCKING CHEATING."*), beyond it
  only what was decided: appServer's `DEBUG` (desk/G2.5: *"DEBUG auto-verb supplied by appServer is approved."*) and its `remote` and `listener` on every server (goal/G47.5). **No FS
  set** among them.
- **Every broken call is refused at the door** (goal/G41.30; Andy: *"this needs fixing in this item."*; an app's in its own
  process, decided 9): from its declaration, a raw call over http breaks each verb's arguments three ways, an argument of
  the wrong type, a required one left out, one the verb does not name; each answers a 4xx with a `code`, never a 2xx, a
  5xx, a handler failed, or no answer before the test's limit; no clock of its own ends a wait. A branch that declares no verb has no call to break, and says so.
- **Its `data.js` served at its path** (box v182: a branch file is loaded by its path, `data.js` exactly as `api.js`):
  **the node serves it as a script that calls `makeStore`**. No page is opened: a -general test runs no browser.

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
  `<name>.json` alone, is no branch and is not judged. The node part runs on two new-shape branches: bundle, a trunk branch every
  node serves, and `spirit/zznewshape/`, planted in a copy of the tracked tree the runner judges and in the provided node's tree
  before it starts; the old shape went with goal/G49.38.

## The node part on a new-shape branch (goal/G49.35)

The node part judges a branch of `script.js` and `client/script.js` by its `script.js`, under its path in dots as the node keys it: its `script.js`, required on the node, stands at its folder's path with its verbs bound; the interface the node
serves is its `script.js`, word for word; it serves exactly the verbs its `script.js` declares; the shell downloads its
`client/script.js`. The tree holds, the FS set and the broken calls judge it too.

This test plants `spirit/zznewshape/`, its `script.js`, `client/script.js`, `server/script.js` (the node work that serves its one verb),
`ping.json` and `AGENTS.md`, the same in the runner's copy and on the node: the four checks are green on it. A second copy declares a
verb, pong, the node does not serve: its placing, its interface and its verbs are red.

## Both sides of the wire refuse alike (goal/G49.42)

Andy: *"I consider it a felony if not both sides of the wire use the exact same <branch>/script.js to validate request
argument."*, *"get wsl's proposal done, assert the equal response to garbage/invalid verb arguments on both sides of the
wire....."*, *"i need asserted type checking for everything that goes on the wire. always."*

- **Every garbage call is refused alike by the sender and by the node**: for every verb of every branch the node serves, apps
  switched on among them, the garbage is each argument of a wrong type, each required one left out, one the verb does not
  name, each argument given in turn every kind JSON.parse makes that its type refuses, and arguments that are no object. Each is
  asked of the sender, `spirit.checkArgs` with the verb's rules from the judged tree's own `<branch>/script.js`, in a process of
  the node's own run root, so the keys it knows are the node's; and sent raw to the node over http. Each must be refused by
  both, a 4xx from the node, with the same `code` and the same words (`error`, the sender's `message`). A call the sender
  takes, a verb with an argument no type file judges, or a node that does not name the branch, is red.

#### What its test must try to break

On the planted `spirit/zznewshape/`, judged alone against the provided node: from the copy whose `script.js` is the node's, the
rule keeps; from a copy whose `ping` takes `spirit/type/number/integer/script.js` where the node's takes a word, the sender's
script.js drifted from the receiver's, it is red.

## One place for a verb's request and reply (goal/G49.42)

Andy: *"ONE SINGLE PLACE FOR EVERY BRANCH VERBS REQUEST AND REPLY VALIDATION. ASSERTED. NOW!"*, and of the verb files: *"that
part is obviously the json format for both sides of verbs"*.

- **Each verb's `<verb>.json` describes its request and its reply**, every field by a type path; a field holding fields is an
  object of them, a list of rows a list of one such object.
- **No other file holds a copy**: the branch's `script.js` lists its verbs by name, a list of words (a page function's own argument
  check, or a manifest's, is no verb's). The app server accepts no sample beside a handler (goal/G49.68), so no rule searches server code for one.

#### What its test must try to break

The planted `spirit/zznewshape/` as it stands, its ping's arguments in its `script.js` and server code as well as in `ping.json`
and no reply described, breaks both; a copy where `ping.json` alone describes the request and the reply, its `script.js`
naming the verb alone (`verbs: ['ping']`) keeps both.
