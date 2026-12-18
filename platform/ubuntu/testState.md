# Test state: ubuntu

## The files with the most severe reds

A red is a check that failed. Each row is one file: how many reds it has, and its most severe one. Severity is from 0 to 1, how much the check matters.

| | File | Reds | Highest severity | Its most severe red | Checked |
|---|---|---|---|---|---|
| ❌ | `spirit/element/markdownIt/lib/markdown-it.umd.min.js` | 1 | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 6 | 0.70 | `spirit/testicle/run/none/script.js` no tracked file of the repository names spirit/run/node_modules | Friday, December 18, 2026, 19:47 UTC |
| ❌ | `spirit/testicle/test/any/noFuckingGarbage/script.js` | 1 | 0.70 | `spirit/testicle/test/any/noFuckingGarbage/test/script.js` over the whole tree, with a script missing its own test, the check is red | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/console/command/script.js` | 19 | 0.40 | `spirit/console/command/test/script.js` "path <" at the root is refused with an error, and the path stays the root | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 7 | 0.40 | `spirit/app/testicle/job/publishdata/cgi/test/script.js` a failed run prints nothing: run outside a git clone, nothing on its stdout or its stderr | Friday, December 18, 2026, 17:14 UTC |
| ❌ | `spirit/app/agent/engine/script.js` | 4 | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 4 | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/desk/engine/script.js` | 4 | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 4 | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/job/analyze/script.js` | 4 | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 19:46 UTC |

**Written Friday, December 18, 2026, 19:49 UTC on andy-ubuntu by publishdata at `4525a86ea`, from this node's testicle.db; no suite was re-run.**

64782 tests, 64707 green, 75 red.

## Cognitive

A model's gaps in the documentation, not failing tests; they are not counted above.

none

## Red

Every other red, one row each, the most severe first. The ones in the table above are not listed again.

| | File | Severity | Red | Checked |
|---|---|---|---|---|
| ❌ | `spirit/testicle/run/none/script.js` | 0.70 | `spirit/testicle/run/none/script.js` none of them names the old run://test/, in code, comment or document | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.50 | `spirit/testicle/run/none/script.js` no tracked file mentions backup, in any case, by path or by content (this rule's own three files and the third-party codeMirror  | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/agent/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/agent/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it requires spirit.js first | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/agent/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict', takes spirit first, and loads the tree only through spirit.requireScript | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it requires spirit.js first | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict', takes spirit first, and loads the tree only through spirit.requireScript | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/desk/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/desk/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it requires spirit.js first | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/desk/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict', takes spirit first, and loads the tree only through spirit.requireScript | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it requires spirit.js first | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict', takes spirit first, and loads the tree only through spirit.requireScript | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/job/analyze/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/job/analyze/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it requires spirit.js first | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/job/analyze/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict', takes spirit first, and loads the tree only through spirit.requireScript | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it requires spirit.js first | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict', takes spirit first, and loads the tree only through spirit.requireScript | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it requires spirit.js first | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict', takes spirit first, and loads the tree only through spirit.requireScript | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/scriptRecord/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/scriptRecord/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/scriptRecord/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it requires spirit.js first | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/scriptRecord/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict', takes spirit first, and loads the tree only through spirit.requireScript | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "path <<" at the root is refused with an error, and the path stays the root | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "verb card" at the root, the spirit branch, answers spirit/card.json's description and request in JSON, with "usage" at the very | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "verb item.get" at spirit.app.desk answers item.get.json's description and request, its usage naming item.get and its id | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "verb nope", a verb the spirit branch does not have, answers a JSON error, and the path stays | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "verb" at spirit.app.agent.test, a folder with no api.js, answers a JSON error | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "verb" at spirit.app.desk prints the verbs the console offers there, sorted | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "verb" at the root, the spirit branch, lists its verbs in JSON, by name only and sorted, as spirit.verbs names them | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a dot sequence counts from the path in state: "path app.agent" at app (app.app.agent) is refused, the path stays | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a double quote typed \" inside a quoted value arrives as one: setDescription description="a \"quoted\" word" | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a number argument is read as a number: at spirit.net, fetch timeoutMs=5 of this machine is refused this-machine, never bad-reque | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a path to a folder that does not exist under spirit is refused with an error, and the path stays | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a value with a space, put in double quotes, arrives whole: setDescription description="said in four words" | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a verb the node refuses shows the refusal as a JSON error, and the path stays: fetch timeoutMs=five at spirit.net | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a verb's answer is printed as JSON.stringify(it, null, 2) | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a yes/no argument is read as true or false: at spirit.contact, search keep=true answers | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` an object argument is read as JSON: debug debug={"on":...} sets the node's debug flag | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` at spirit.app, "active key=spirit.app.icons active=true" answers the empty object, through the function its api.js names | Friday, December 18, 2026, 17:14 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` at the root, "card" executes spirit.card and shows its answer as JSON.stringify(answer, null, 2) | Friday, December 18, 2026, 17:13 UTC |
| ❌ | `spirit/nodeStore/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/nodeStore/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/nodeStore/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it requires spirit.js first | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/nodeStore/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict', takes spirit first, and loads the tree only through spirit.requireScript | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/relay/dump/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/relay/dump/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/relay/dump/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it requires spirit.js first | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/relay/dump/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict', takes spirit first, and loads the tree only through spirit.requireScript | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every spirit.requireScript of a written path names a file that exists | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` no tracked file names one of the six folders in mixed case, by path or by content | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/type/string/ID/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/type/string/ID/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/type/string/ID/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it requires spirit.js first | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/type/string/ID/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict', takes spirit first, and loads the tree only through spirit.requireScript | Friday, December 18, 2026, 19:46 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/cgi/test/script.js` a look prints nothing: nothing on its stdout or its stderr | Friday, December 18, 2026, 17:14 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/cgi/test/script.js` a whole run prints nothing: nothing on its stdout or its stderr | Friday, December 18, 2026, 17:14 UTC |
