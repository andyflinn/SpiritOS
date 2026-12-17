# spirit/app/adapter/script.js

The node's client of its app servers: it asks a server over its pipe and reads the answer. This file specifies it only
where a requirement here names it.

## Requirements

### A server of spirit/app/ has its door in spirit/state/<name>/ (goal/G43.12)

`pipePathFor(root, name, platform)` names it, and Windows gets a pipe name of its own. Andy: *"their new door.sock will
live in run://spirit/state/<name>/, owned by the node."* Judged in `./appServerMount.md`.

### The owner's answer on loopback comes back whole (goal/G41.28)

The ruling cw built to, for a manager bigger than one answer: the owner's call that came in on loopback is marked, and
appClient and appServer let that one answer past `ANSWER_MAX`; every other answer stays bounded.

- The owner, on loopback, asks a throwaway app server planted in the provided node's tree (goal/G47.3; goal/G49.70: planted
  with the planter, the node restarted to see it, the tree put back and the node restarted again at the end, the cgi's
  marks kept in a temp folder of the test's own) for a text past `ANSWER_MAX`: it
  comes back whole, every byte (no branch carries an FS set since goal/G43.20, so no server folder is read through one).
- Not tested here yet: the same answer asked through the relay is refused `app-answer-too-large`. It needs a relay in
  the test.

## What its test must try to break

- A cut answer, or a refusal, for the owner on loopback.

## Two kinds of row: permanent and one-shot (goal/G43.19, box v16)

Andy: *"there will simply be two kinds, permanent or one-shot processes."*, and *"the node must execute spirit/app/<name>/<name>.js with the request, instead of routing it to a server, like a cgi-script, and that process lives only as long as the request."* Icons, the first one-shot app, switched on in the same scratch; its verbs are its own `api.js`'s.

- The world: the process list finds the permanent server's script running, once, so it can judge a run.
- Icons switched on and idle: nothing runs `icons.js`.
- The node's branch list (`spirit.branch`, `{ branches }`, goal/G49.45) holds icons and the permanent row beside it, and starts no run of icons: the door lists from disc and asks no server.
- The box, 9: six calls of icons' `icon.search` asked at once are each answered; a run was seen; never two runs of its cgi script at once; none is left running.

## The node runs no app code (goal/G43.32)

Andy: *"isolation, we don't want the NODE to run the validation, because we want the node kept safe from "foreign"
code."*, *"so, really the appClient.js has no business running or parsing code. that must be done by the plugin. i don't
care if it's spirit/server/app/script.js, since it'll crash with the server process and leave the node intact."*, and *"for
one-shot servers, appClient launches appServer with the argument "spirit/app/<name>/name.js", then the appServer module
"requires" that script and passes it a ready-made spirit-object with it's spirit.checkArgs already done"*. The box: *"The
node starts every app server, one-shot and long-running alike, as appServer.js with the app's path"*.

- `appClient.js` loads no app's `api.js`, nor any other of an app's code (no `require` or `spirit.requireScript` of it).
- A permanent app server runs as `spirit/server/app/script.js` with the app's script path after it (read from the process's
  command line, on Linux).
- A call that breaks a one-shot app's verb file (`icons.icon.search {text: 42}`, `text` not words) is refused 400 by the node,
  checked against the verbs of the app's `script.js`, and no run of the app starts for it (goal/G49.70, Q3, Andy: *"yes. that
  makes sense."* to the node refusing a bad call to a one-shot app by its verb file instead of starting the app's process only
  to refuse it). A good call after it starts a run, and that run is `spirit/server/app/script.js` with the app's path.

### What its test must try to break

- `require(row.api)`, or any load of an app's code, left in `appClient.js`.
- A node that still starts `spirit/app/<name>/<name>.js` itself, without `appServer.js` in front.
- A bad call to a one-shot app that still starts a run of the app before it is refused.

## A cgi leaves by itself (goal/G49.68)

Andy: *"even a cgi may publish multiple event when responding to a request, the cgi still needs to exit on its own...."*

- A call that is not `run` is not closed by the node at its answer: its process leaves by itself.
- One that does not leave is closed by the node after its limit, and the app answers the next call.
- A run in progress has no limit.

- The early check of a one-shot's request also runs when the verb's request is one type's path (goal/G49.70), checked against that type's members.

### A permanent app switched off is served no more (goal/G49.70)

- `serve(name, false)` takes any registered app out of `served()` and `servers()`, a permanent one as a one-shot one; the job engine calls it when an app switched off has its server stopped, so `spirit.branch` and `spirit.verb` name the app no more. Registering it again, when it is switched on, serves it again.
