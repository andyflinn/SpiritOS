# Test state: ubuntu

## The files with the most severe reds

A red is a check that failed. Each row is one file: how many reds it has, and its most severe one. Severity is from 0 to 1, how much the check matters.

| | File | Reds | Highest severity | Its most severe red | Checked |
|---|---|---|---|---|---|
| ❌ | `spirit/app/testicle/engine/script.js` | 2 | 0.90 | `spirit/app/testicle/engine/test/script.js` in manual the ttl counts only the run in hand: two scripts changed and one suite pressed, no ttl heard above that suite's own ti | Sunday, December 20, 2026, 19:08 UTC |
| ❌ | `spirit/script.js` | 13 | 0.80 | `spirit/test/script.js` after the logout the relay holds the login no more | Sunday, December 20, 2026, 19:15 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 11 | 0.80 | `spirit/contact/faceHome/test/script.js` owner.command from that face is refused, because the relay's word opens nothing | Sunday, December 20, 2026, 19:14 UTC |
| ❌ | `spirit/testicle/headLessChrome/relayPreload/script.js` | 2 | 0.80 | `spirit/testicle/run/none/script.js` no script but spirit/script.js climbs from its own folder to the run folder | Sunday, December 20, 2026, 17:26 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 4 | 0.70 | `spirit/testicle/run/none/script.js` no tracked file of the repository names spirit/run/node_modules | Sunday, December 20, 2026, 19:17 UTC |
| ❌ | `spirit/testicle/test/any/noFuckingGarbage/script.js` | 1 | 0.70 | `spirit/testicle/test/any/noFuckingGarbage/test/script.js` over the whole tree, with a script missing its own test, the check is red | Sunday, December 20, 2026, 16:42 UTC |
| ❌ | `spirit/console/command/script.js` | 19 | 0.40 | `spirit/console/command/test/script.js` "path <" at the root is refused with an error, and the path stays the root | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/app/agent/engine/script.js` | 4 | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Sunday, December 20, 2026, 19:17 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 4 | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Sunday, December 20, 2026, 19:17 UTC |
| ❌ | `spirit/app/desk/engine/script.js` | 4 | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Sunday, December 20, 2026, 19:17 UTC |

**Written Monday, December 21, 2026, 01:32 UTC on andy-ubuntu by publishdata at `a31733135`, from this node's testicle database; no suite was re-run.**

81528 tests, 81438 green, 90 red.

## Cognitive

A model's gaps in the documentation, not failing tests; they are not counted above.

none

## Red

Every other red, one row each, the most severe first. The ones in the table above are not listed again.

| | File | Severity | Red | Checked |
|---|---|---|---|---|
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` spirit.job.create of /bin/sh is still refused, starred or not | Sunday, December 20, 2026, 19:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` the node holds no face on that relay any more | Sunday, December 20, 2026, 19:13 UTC |
| ❌ | `spirit/testicle/headLessChrome/relayPreload/script.js` | 0.80 | `spirit/testicle/run/none/script.js` no script but spirit/server/script.js and spirit/console/script.js loads spirit/script.js itself | Sunday, December 20, 2026, 17:26 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.70 | `spirit/testicle/run/none/script.js` none of them names the old run://test/, in code, comment or document | Sunday, December 20, 2026, 19:17 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 0.60 | `spirit/app/testicle/engine/test/script.js` -node is handed node and none, never browser; -browser browser and none, never node | Sunday, December 20, 2026, 19:02 UTC |
| ❌ | `spirit/app/agent/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one loads only node's own modules by a plain require, or is page code | Sunday, December 20, 2026, 19:17 UTC |
| ❌ | `spirit/app/agent/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it loads only node's own modules by a plain require | Sunday, December 20, 2026, 17:26 UTC |
| ❌ | `spirit/app/agent/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict' and loads the tree only through spirit.requireScript | Sunday, December 20, 2026, 17:26 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one loads only node's own modules by a plain require, or is page code | Sunday, December 20, 2026, 19:17 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it loads only node's own modules by a plain require | Sunday, December 20, 2026, 17:26 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict' and loads the tree only through spirit.requireScript | Sunday, December 20, 2026, 17:26 UTC |
| ❌ | `spirit/app/desk/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one loads only node's own modules by a plain require, or is page code | Sunday, December 20, 2026, 19:17 UTC |
| ❌ | `spirit/app/desk/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it loads only node's own modules by a plain require | Sunday, December 20, 2026, 17:26 UTC |
| ❌ | `spirit/app/desk/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict' and loads the tree only through spirit.requireScript | Sunday, December 20, 2026, 17:26 UTC |
| ❌ | `spirit/app/testicle/database/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Sunday, December 20, 2026, 19:17 UTC |
| ❌ | `spirit/app/testicle/database/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one loads only node's own modules by a plain require, or is page code | Sunday, December 20, 2026, 19:17 UTC |
| ❌ | `spirit/app/testicle/database/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it loads only node's own modules by a plain require | Sunday, December 20, 2026, 17:26 UTC |
| ❌ | `spirit/app/testicle/database/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict' and loads the tree only through spirit.requireScript | Sunday, December 20, 2026, 17:26 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.40 | `spirit/app/testicle/job/publishdata/cgi/test/script.js` a failed run prints nothing: run outside a git clone, nothing on its stdout or its stderr | Sunday, December 20, 2026, 19:00 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "path <<" at the root is refused with an error, and the path stays the root | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "verb card" at the root, the spirit branch, answers spirit/card.json's description and request in JSON, with "usage" at the very | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "verb item.get" at spirit.app.desk answers item.get.json's description and request, its usage naming item.get and its id | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "verb nope", a verb the spirit branch does not have, answers a JSON error, and the path stays | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "verb" at spirit.app.agent.test, a folder with no api.js, answers a JSON error | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "verb" at spirit.app.desk prints the verbs the console offers there, sorted | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "verb" at the root, the spirit branch, lists its verbs in JSON, by name only and sorted, as spirit.verbs names them | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a dot sequence counts from the path in state: "path app.agent" at app (app.app.agent) is refused, the path stays | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a double quote typed \" inside a quoted value arrives as one: setDescription description="a \"quoted\" word" | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a number argument is read as a number: at spirit.net, fetch timeoutMs=5 of this machine is refused this-machine, never bad-reque | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a path to a folder that does not exist under spirit is refused with an error, and the path stays | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a value with a space, put in double quotes, arrives whole: setDescription description="said in four words" | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a verb the node refuses shows the refusal as a JSON error, and the path stays: fetch timeoutMs=five at spirit.net | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a verb's answer is printed as JSON.stringify(it, null, 2) | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a yes/no argument is read as true or false: at spirit.contact, search keep=true answers | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` an object argument is read as JSON: debug debug={"on":...} sets the node's debug flag | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` at spirit.app, "active key=spirit.app.icons active=true" answers the empty object, through the function its api.js names | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` at the root, "card" executes spirit.card and shows its answer as JSON.stringify(answer, null, 2) | Sunday, December 20, 2026, 16:44 UTC |
| ❌ | `spirit/element/search/app/changeAppIcon/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its search keeps the search rules | Sunday, December 20, 2026, 17:27 UTC |
| ❌ | `spirit/element/search/app/changeAppLabel/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its search keeps the search rules | Sunday, December 20, 2026, 17:27 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its search keeps the search rules | Sunday, December 20, 2026, 17:27 UTC |
| ❌ | `spirit/element/search/app/list/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its search keeps the search rules | Sunday, December 20, 2026, 17:27 UTC |
| ❌ | `spirit/element/search/app/row/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its search keeps the search rules | Sunday, December 20, 2026, 17:27 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its search keeps the search rules | Sunday, December 20, 2026, 17:27 UTC |
| ❌ | `spirit/element/search/app/rowFormToggle/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its search keeps the search rules | Sunday, December 20, 2026, 17:27 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` a planted long value in a row wraps or clips, and nothing shows past the row's edge | Sunday, December 20, 2026, 17:27 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` the list scrolls: its box keeps its size and its scrollHeight is greater than its clientHeight | Sunday, December 20, 2026, 17:27 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` the list's box has a stated size, from its pane and not from its rows | Sunday, December 20, 2026, 17:27 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` when the list is scrolled, its title and buttons stay at the top | Sunday, December 20, 2026, 17:27 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its search keeps the search rules | Sunday, December 20, 2026, 17:27 UTC |
| ❌ | `spirit/element/search/app/tile/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its search keeps the search rules | Sunday, December 20, 2026, 17:27 UTC |
| ❌ | `spirit/nodeStore/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Sunday, December 20, 2026, 19:17 UTC |
| ❌ | `spirit/nodeStore/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one loads only node's own modules by a plain require, or is page code | Sunday, December 20, 2026, 19:17 UTC |
| ❌ | `spirit/nodeStore/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it loads only node's own modules by a plain require | Sunday, December 20, 2026, 17:26 UTC |
| ❌ | `spirit/nodeStore/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict' and loads the tree only through spirit.requireScript | Sunday, December 20, 2026, 17:26 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Sunday, December 20, 2026, 17:26 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Sunday, December 20, 2026, 19:17 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every spirit.requireScript of a written path names a file that exists | Sunday, December 20, 2026, 19:17 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/cgi/test/script.js` a look prints nothing: nothing on its stdout or its stderr | Sunday, December 20, 2026, 19:01 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/cgi/test/script.js` a whole run prints nothing: nothing on its stdout or its stderr | Sunday, December 20, 2026, 19:01 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` a cgi app's run called from the face runs it | Sunday, December 20, 2026, 19:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` a relay whose owner mark is this node's key is joined and a face is set on it | Sunday, December 20, 2026, 19:14 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` owner.command from the face reaches the door | Sunday, December 20, 2026, 19:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` spirit.fs.save from the face writes the file | Sunday, December 20, 2026, 19:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the face logs in there | Sunday, December 20, 2026, 19:14 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the node holds a face on the relay | Sunday, December 20, 2026, 19:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the node joins it by its mail and sets a face | Sunday, December 20, 2026, 19:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the relay has sent this node its owner's report | Sunday, December 20, 2026, 19:14 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` a test flipped on the node while the list is open shows once, by its new current row | Sunday, December 20, 2026, 16:43 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` a test set on the node shows in the list with no press | Sunday, December 20, 2026, 16:43 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` a real node has a real face on a starred relay, logged in | Sunday, December 20, 2026, 19:15 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` logged in, none of boot.js, shell.css or face.css came as the relay's own file | Sunday, December 20, 2026, 19:15 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` logged in, the face draws the home node's shell | Sunday, December 20, 2026, 19:15 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` logged out by spirit.faceLogin.logout, the page shows the one field again | Sunday, December 20, 2026, 19:15 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` logged out, it loads nothing but spirit/script.js, the seal, spirit/shell/seal/script.js, and face.html's codeMirror files | Sunday, December 20, 2026, 19:15 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` logged out, the page shows one field | Sunday, December 20, 2026, 19:15 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` spirit.faceLogin holds state, login and logout | Sunday, December 20, 2026, 19:15 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` the browser holds the login | Sunday, December 20, 2026, 19:15 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` the relay serves /spirit/script.js | Sunday, December 20, 2026, 19:15 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` the relay serves /spirit/shell/seal/script.js | Sunday, December 20, 2026, 19:15 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` the relay serves the face its page | Sunday, December 20, 2026, 19:15 UTC |
