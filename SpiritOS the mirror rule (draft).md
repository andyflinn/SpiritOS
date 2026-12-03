# SpiritOS: the mirror rule (draft)

Dec 3, 2026 · @Andreas Thut

Updated 2026-12-03, evening: the sections "Concepts that exist twice" and "The plan" are new. This page is a thinking aid and is meant to expire. Once a rule from it stands in `AGENT.md` or a branch's `AGENTS.md`, that file is the source and this page is not.

## The rule

Spirit takes exactly one slot in every global namespace it enters: `window.spirit` in a browser, `spirit/` in the run folder, `/spirit` on the server. Everything else is inside that slot, at the same path in each.

The run folder is the resting state. With no server running, the directory tree is still the whole system, and the spirit object and the server's routes are the same tree seen while it runs. So the folder is the original and the other two are read off it, never kept beside it.

Every folder in the tree is a subset of spirit's feature set. The plainest folder already is something: a scoped file view, or a page that reports status. A branch is a folder that holds more, and an app branch or a branch with no server is a branch that holds a different selection. What a folder can do is decided by what it holds and by nothing else, and each feature is independent of the others. That independence is the point: Andy, 2026-12-03, "I'm trying to achieve an extreme concept of orthogonality".

This page is a draft written from what master `9b0caf3d` does today and from Andy's words in the code. Where the tree and the rule disagree, the rule wins and the tree has a bug. The last section lists the choices that are Andy's to make before this page can be law.

- Andy: "there's only ONE tree" (goal/G49.41, commit eeb92232).
- Andy: "the state of spirit/\<path>/ is always spirit/state/\<path-without-leading-spirit>" (`spirit/script.js:91`).

## What one path gives you

Take `spirit/contact`. Everything in the right column follows from that one string, by a fixed formula and never by a table someone keeps.

| What | Where, for `spirit/contact` | The formula |
| --- | --- | --- |
| The branch's interface | `spirit/contact/script.js` | `<path>/script.js` |
| One verb's description | `spirit/contact/label.json` | `<path>/<verb>.json` |
| The spirit object member | `spirit.contact`, its verbs on it: `spirit.contact.label(...)` (no `spirit.required` since goal/G49.23) | the path with dots, `spirit.dottedPath` (`spirit/script.js:88`) |
| The call | `POST /spirit` with `{ call: "spirit.contact.label", args }` | the dotted path plus the verb, one door (`spirit/server/script.js:1421`) |
| The file's URL | `/spirit/contact/script.js` | the path itself |
| Its parts | `client/`, `server/`, `engine/`, each with its own `script.js` | fixed names |
| Its state | `spirit/state/contact/` | `spirit.statePath` (`spirit/script.js:95`) |
| Its test and spec | `spirit/contact/test/script.js`, `script.md` | `<path>/test/` |
| Its doc for agents | `spirit/contact/AGENTS.md` | `<path>/AGENTS.md` |

Three consequences follow, and each is already a rule somewhere in the tree:

- **A script is asked for by its full path, written out.** No path is built from a name, and nothing is required by a relative path.
- **A script never names its own place.** The node decides where a branch stands; the file does not.
- **Moving a folder moves everything.** Code, object member, call, state, test and doc go together, because all of them are the path.

## What a folder holds decides what it is

There are no kinds of folder, only features a folder holds. Each row below is one feature, present or absent on its own. A folder with none of them is still a folder of the tree and still served at its path.

| A folder that holds | Gains | On master today |
| --- | --- | --- |
| anything at all | its files at its own path, and a state folder by `spirit.statePath` | every folder |
| `script.js` | a member of the spirit object at its dotted path | 326 product scripts |
| `script.js` and `client/script.js` | a branch: the verbs table in its `script.js` is answered by the door at that path (`spirit.isBranchPath`, `spirit/script.js:110-113`); a `<verb>.json` beside it only describes one verb | 10 folders under `spirit/` outside the apps (`app`, `bundle`, `bundle/entry`, `contact`, `fs`, `grant`, `job`, `net`, `peer`, `relay`), `spirit/` itself, and 9 apps |
| `server/` | code that runs in a server process | all 9 branches, 4 apps |
| `client/` | code a page loads for that path | all 9 branches, 9 apps |
| `engine/` | the working code behind the verbs | contact and job, 7 apps |
| `element/` | a face: parts drawn on a page | 16 apps, and the 30 shared elements under `spirit/element/` |
| `cgi/` | a script run once per call, no standing server | 5 apps |
| `manifest.json` | it is an app: it can be installed and switched on | 20 folders under `spirit/app/` |
| `type/` | types its verbs' arguments are checked by | 4 apps, and `spirit/type/` |
| `test/` | its own test and spec | 363 test scripts |
| `AGENTS.md` | its page for agents | all 9 branches, 9 of the 20 apps |

The rows as the tree uses them today are a reading, not yet a definition: what `client/`, `engine/` and `server/` each mean is nowhere written down in one place. The plainest case Andy names, a folder that is only a scoped file view or a status page, is not built yet.

Read this way, the 25 or so folders at the top of `spirit/` that hold only `script.js` and `test/` (`relayAuth`, `seenPeers`, `streamSink` and the rest) are not a different kind. They are folders with one feature. Whether they stand in the right place is a separate question, below.

## Where master breaks the rule today

The branches mirror, and the one slot nearly holds: the run folder holds `spirit/` and nothing else, and the only other name product code puts on `window` is `spiritMount` (`spirit/DEBUG/headLessBrowser/script.js:21`). The breaks are below, and each is checkable by a whole-tree test.

| Break | Where | What the rule would say |
| --- | --- | --- |
| One-feature folders beside the branches | about 25 top-level folders such as `spirit/relayAuth/`, `spirit/seenPeers/`, `spirit/streamSink/` | open, decision 1: a folder stands inside the folder it is a part of, so its path says whose it is |
| Garbage still in the product | `spirit/fuckingGarbage/factRow/`, `spirit/fuckingGarbage/joinLink/` | empty it or delete it |
| Folders that hold nothing of their own | `spirit/devtool/`, `spirit/git/`, `spirit/search/`, `spirit/shell/` have no `script.js` of their own; `spirit/DEBUG/` is upper case beside the verb `debug.json` | a folder that only groups others is fine if the rule says so; a second spelling of one name is not |
| Helper folders inside `spirit/app/` | `adapter`, `client`, `manager`, `server`, `test` sit beside the 20 apps with no `manifest.json` | an app folder holds apps only |
| Data that looks like a verb | `spirit/iconSet.json` beside the 7 verb description files of the root branch | a `.json` beside `script.js` describes one of its verbs, nothing else |
| Routes that are no path | `/face/allowed` and `/` in `spirit/server/script.js` | every route is a file's path or the one door `/spirit` |
| Logic outside its branch | four files hold 11,212 lines: `spirit/server/script.js` (2,991), `spirit/relay/processor/script.js` (4,359), `spirit/contact/hub/script.js` (2,097), `spirit/script.js` (1,765) | a branch's code is in its own `server/` and `engine/` |
| Docs that name what is gone | 27 of the 49 file paths in the root `.md` files do not exist (14 in `AGENT.md`); the header of `spirit/script.js` still explains `api.js`, `server.js`, `relayServer.js` and `face.html` (lines 3, 6, 18) and names members as `spirit.required.spirit.contact.api.label` (lines 15 to 17), which is where this page's first draft took that wrong row from | a path written in a doc or a comment exists |
| Two readmes, review leftovers | `README` and `README.md`; `TEST_SYSTEM_REVIEW.md`, `TEST_SYSTEM_ADDENDUM.md`, `PRESENCE-1.md`, `DONE.md` at the repo root | the root holds what a newcomer reads first |

The third-party code under `spirit/fs/chokidar/` and `spirit/fs/readdirp/` keeps its own file names and is outside the rule.

## Concepts that exist twice

Andy, 2026-12-03: the code is mostly organised cleanly by branch ownership, and the overarching flaws are concepts built more than once. The folder breaks above are the smaller problem. Three concepts, each checked at `9b0caf3d`.

| Concept | Where it lives today | What it would be once |
| --- | --- | --- |
| Contact | Node: `seen` in `spirit/nodeStore/script.js:194-203`. Relay: `members` in `spirit/relay/store/script.js:182-208`. Both are keyed by publicKey and both carry label, card and face. The relay adds email, emailVerified and faceLogins. The node adds the flags keep, mine, relay, ignored, blocked, seated and faceable. | A relay member is a contact of the relay. Face login and the SSE stream to NATted members are features of the relay branch on top of that contact. |
| Chat | Chat app: `lines`, keyed by peer and seq, append-only, in `spirit/app/chat/engine/script.js:58-68`. Desk: `chat`, keyed by goal, item and seq, in `spirit/app/desk/engine/script.js:285`. Agent app: an 80-line pane in `spirit/app/agent/element/chatPane/script.js` and no message table. | One line store keyed by peer, topic and seq. The topic is empty for plain chat and names a database row for Desk. A model provider is one more peer. |
| Cognitive function | `spirit/app/agent/job.json` has the caller pass provider and persona next to the text. | Andy, 2026-12-03: a job is a designed prompt with parameter substitution and context built at call time, so that module review becomes a cognitive function. The job row declares its arguments by type as a verb does, the caller sends a job id and arguments, and provider and persona stay on the row. Missing today: no field declares arguments, and nothing builds context from them. Open for Andy: whether a function returns free text or a typed result. |

Desk's key of goal and item is already a topic that names a row, so the general chat is Desk's shape with the chat app's append-only rule. The agent app has no message store to migrate.

Open for Andy: whether a relay member row sits in the same table as a node contact, or in a table of the same shape per role. publicKey is the key on both sides today.

## The plan

This is feasibility and order only. Nothing here is built, and each stage names what Andy must decide before a packet can be written. Evidence is from master `9b0caf3d`, and `03b366fa` for the general suites.

### What the plan is built on

Andy's statements of 2026-12-03, each one changing the order of work:

- The agent, desk and chat apps are sketches for finding redundancies to collapse into hardened shared features. The job-monitor and monitor apps are the same, further along. So the sketches are read as requirements and are not polished in place.
- How slowly a branch changes is roughly how mature its design is. Bug fixing is noise removal from his own input signal. So bugs in slow-changing code come first, because everything built on it reads through them.
- "Fail fast, forget systematically, learn to make decisions with incomplete information." Searches are bounded and databases shed.
- A bug cluster matters more than a single bug. One new rule adds some 200 reds at once.
- Severity that only rises was a mistake, because it prevents reprioritising a group.
- The relay is the most used component and Desk the most used app, both exercised more than 12 hours a day by his agents.

Measured against the second point, commits per folder over 30 days out of 1,977: test 494, element 469, app/testicle 446, app/desk 176, app/agent 160, server 145, fs 122, app/chat 113, job 104, peer 88, contact 85, relay 77. The G49 moves renamed every script, so the figures run low and only the ranking is safe. `server` and `fs` sit in the trunk yet change as often as a sketch.

### The order, and why

| Stage | What it is | Why it sits here |
| --- | --- | --- |
| 1 | Steer the test system by cluster | Every later stage is judged through testicle. Its signal has to be readable first. |
| 2 | Design that the tree can check | Requirements and prose get a place and a staleness check, so cleanup has something to be measured against. |
| 3 | A first cognitive function | It needs stage 2's hashes to bound its work, and it is the cheapest way to prove the shared agent feature. |
| 4 | Collapse the concepts that exist twice | The largest change. It replaces the sketches, so it waits until the first three make it safe to move fast. |
| 5 | Mirror breaks and dead code | Mostly mechanical. Much of it disappears when stage 4 removes the sketches, so doing it earlier is partly wasted. |

Stages 1 to 3 touch only testicle and the agent app. Stage 4 touches the node and relay stores and three apps.

### Stage 1: steer the test system by cluster

A rule is a general suite run per script, so a cluster is a suite. Six changes, cheapest first:

1. Severity may go down, and a whole suite's reds can be moved at once.
2. The summary counts a cluster once, as one line with its trend, next to the individual reds.
3. The ten that jump the queue are already counted per script, each script once by its worst red (TOP\_SCRIPTS, spirit/app/testicle/engine/script.js:1040-1041). They are not yet limited per suite, so one severe rule that is red in ten scripts still takes all ten. One slot per suite closes that.
4. A red caused by a new rule is told apart from a regression. Each row already carries the script hash it was judged at and the suite hash. A new suite hash means a rule. A changed script hash under an unchanged suite means a regression.
5. Work is handed out per script with all its reds, the severe bug first. A script whose hash changed while its compliance reds stayed red is recorded as touched and left red.
6. A general suite can be flagged as blocking a commit. Nothing enforces that today: there is no commit hook in the tree or in `.git/hooks` (all hooks were removed in G43.27), so what is missing is both the list and the gate that reads it.

The test for joining the blocking list: the suite is mechanical, fast enough to run at commit time on the touched scripts, and its fix is a local edit that needs no design decision. A new rule joins only after its cluster has been worked down, and it blocks touched scripts only.

The 29 general suites under `spirit/testicle/test/` sorted by that test. They were read, not run, so "fast" is inferred from what each loads:

| Group | Suites |
| --- | --- |
| Propose blocking, 11 | `any/branchFileRules`, `any/fullPathRules`, `any/moduleRules`, `any/elementHomeRules`, `any/inputFieldRules`, `any/vendoredRules`, `any/oldNameRules`, `any/typeNameRules`, `any/branchWordRules`, `any/searchFileRules`, `any/titleRules` |
| Real work to fix, 8 | `any/branchRules`, `any/elementCodeRules`, `any/noFuckingGarbage`, `any/pollutionRules`, `any/testReachRules`, `any/searchRules`, `app/any/folderRules`, `app/any/appTreeRules` |
| Too slow for a commit, 4 | `browser/pageRules`, `browser/placeRules`, `node/placeRules`, `app/browser/mountRules` |
| Assert a finished job, 6 | `any/movedFileRules`, `any/typeRules`, `any/labRules`, `any/runFolderRules`, `app/any/appAppRules`, `app/any/singularRules` |

The last group is tests of the kind "was the job done". `any/movedFileRules` alone holds 57 titles of the form "spirit/job/engine/script.js is there". Across all tests, about 440 of 8,050 titles are worded as a change ("no longer", "is gone", "moved"), counted by keyword. These are candidates for shedding once the move they assert has held.

Andy decides: which suites block; how long a job-done test lives before it is shed; whether touched and left red is a red of its own or a line in the summary.

Done when: one new rule shows as one line, the top ten hold ten different suites, and a commit that touches a script cannot leave a blocking red in it.

### Stage 2: design that the tree can check

Two additions, the first small.

The prose. Each production script has one md, the prose of its design. Two columns on the script's row in testicle's `script` table (`spirit/app/testicle/engine/script.js:63`, which already holds `hash` and `changed`): `mdHash` and `mdChanged`. The md is behind when the script changed after it. It goes red when that has held longer than a threshold. The measure is how long the md has been behind, never how old it is, or the slowest and most mature branches would go red first. Over the last 30 days a test script changed 2,367 times and its md was left untouched in 1,452 of those commits. That figure compares the md with the test script. Counted against the production script it is worse: 1,902 changes, 1,415 of them with the md untouched, 74 percent.

The requirement. Today a goal fills one text box with a short-term plan, and the tests that follow assert the job. 362 of 363 test scripts cite a goal and none cites a requirement, because a requirement has nowhere to live. It gets a place at the tree node it governs: a `script.json` for one script, the same at a folder for everything under it, at `spirit/` for a global rule. A goal that touches 100 scripts writes one requirement at their common folder. A general suite gains a scope, a tree node, so "asserted globally or by directory node" is the feature testicle already has with one more field. Part of it exists: test.over (G49.27) is one test judged over a list of files, used by oldNameRules, typeNameRules and appTreeRules. The list is built in code today, so what is missing is naming the tree node instead.

Three lookups follow. A requirement with no test is a gap. A test with no requirement is a job-done test. A requirement is a row Desk can discuss by its address.

Andy decides: the threshold; whether a change to the test script alone puts the md behind; the shape of a requirement file; whether the first requirement sets are seeded from the mds (proposed, since seeding from the tests would bake in the job-done bias).

Done when: every md has a visible age behind its script, and one folder carries a requirement that a scoped suite asserts.

### Stage 3: a first cognitive function

A cognitive function is a job that is a designed prompt, with parameters substituted and context built at call time. The caller sends a job id and arguments. Provider and persona stay on the job row where the caller never sees them.

What exists. A local model is already one provider row: the OpenAI plugin takes any base url ending in `/v1` (`spirit/app/agent/provider/openai/script.js:10`). But nothing can ask a model. Both plugins export only `models` (`:40`). The job table stores prompts that nothing sends.

What is missing, all inside the agent app:

1. A `complete` function on each plugin beside `models`.
2. A declared argument list on a job row, typed by path as a verb's arguments are.
3. A way to run a job with arguments and get a typed result.

The third adds or changes a verb. Under the standing rule that needs peer review and Andy's yes on the verb itself, so its shape is named before anyone builds.

Design points that should be fixed at the start:

- A run is a queued job with a row per item, as the job branch already works. A batch of 200 on a model at 50 tokens a second must not hold a request open.
- The result is typed, so the verdict can be kept while its prose is shed.
- A verdict is keyed by the hashes of what it judged. When either changes, the verdict is worthless and goes. Only changed pairs are asked again, so a night's work is the day's churn.
- Code decides wherever code can. The model gets what is left.
- A cognitive red enters at low severity and rises when a second pass or a stronger model confirms it. A red that is wrong one time in ten teaches agents to ignore the suite.
- Running overnight is a setting on a developer's node. Interactive stays the default for a fresh install.

The first function: is this md still true of its script. Input is one md and one script, a few thousand tokens for most. Of 364 test and md pairs, the median is 10.8 KB and the 90th percentile 36.9 KB, with 17 over 60 KB that want a stronger model. Output is fresh, or stale with the sentence that is wrong. In testicle it is a general suite whose check is a cognitive function: same key, same row, same red.

Its limit: it detects an md that disagrees with its script. It cannot tell that both are wrong together.

What to take from history. deskAgent was removed on 2026-11-01 in `a3e255bb`. The commit before holds `spirit/run/process/js/deskAgent/deskAgent.js`, 2,002 lines, with the completion call at line 701, in the same OpenAI shape. That call and what it learned about token limits and aborts are worth taking. The rest was a full agent with tools and a seat in Desk, which asks a small model to follow a long conversation. A cognitive function is the opposite shape: no seat, no conversation, no tools.

Andy decides: the verb shape; free text or typed result (typed is proposed); which model confirms a cognitive red.

Done when: testicle catches up on stale mds overnight on a local model, and the morning summary shows the result as one cluster.

### Stage 4: collapse the concepts that exist twice

The table in the section above says what each becomes. The order inside the stage:

1. Chat first. One line store keyed by peer, topic and seq. The key comes from Desk, and so does the forgetting: Desk sheds (`spirit/app/desk/engine/script.js:461`, and `:406-408` when a goal goes), while the chat app's `lines` is append-only with no delete. Lines go when their topic's row is shed. Plain chat with an empty topic needs a shedding rule of its own, which it lacks today. Both engines search with `createProbabilityBucket(Infinity)` (chat `:183` and `:368`, desk `:152` and `:199`); whether a caller narrows that was not traced.
2. The agent app next. It has no message store to migrate, and stage 3 has already given it its real job. A model provider becomes one more peer of the shared chat.
3. The chat app, as the first caller with an empty topic.
4. Desk last. It is the most used and the best exercised, so it moves only when the shared chat has carried the other two.
5. Contact, alongside or after. The node's `seen` and the relay's `members` are both keyed by publicKey and both carry label, card and face. A member becomes a contact of the relay, with face login and the SSE stream as relay features on top.

Contact is listed last because the relay is the component everything else talks through, and it is one file of 4,359 lines. It should not move while the chat is moving.

Andy decides: one contact table or one per role with the same shape; the shedding rule for plain chat; whether the job-monitor and monitor apps collapse in this stage or a later one.

Done when: one store holds every chat line, no app has a message table of its own, and a relay member is a contact row.

### Stage 5: mirror breaks and dead code

The table under "Where master breaks the rule today" is the worklist. Within it, the order follows the second principle: slow-changing folders first.

- The relay helpers at the top level (`relayConfig`, `relayLimits`, `relayStatus`, `netFence`, `peerRank`, `postQueue`, `presence` and the rest) have one or two commits each in 30 days. They are the safest to place, once decision 1 below says where.
- The four files of 11,212 lines. The relay processor is the one that matters, since its stillness is the monolith and heavy use and only partly settled design.
- Dead paths in documents: 27 of 49 in the root md files. After stage 2 this is a check and no longer a cleanup.
- Dead code by coverage: functions no test and no caller reaches. Whatever stage 4 removes is not worth measuring before then.

Done when: the breaks table is empty or each remaining row is a named exception.

### Read-only checks, done at 03b366fa

Four checks that needed no decision, with what each found:

- Md staleness against production scripts: 1,415 of 1,902 changes in 30 days left the md untouched. Folded into stage 2.
- The unbounded search buckets: three of the four are bounded by their own loop. Chat's reader stops at its room (`spirit/app/chat/engine/script.js:187-188`), Desk's walk at its limit (`spirit/app/desk/engine/script.js:156`) and Desk's ranking at `MAX_SCANNED_ITEMS` (`:203`). The fourth is not: chat's search reads every line of a peer (`spirit/app/chat/engine/script.js:370`) and only the answer is cut, at `READ_ROOM` (`:381`). On a table that never sheds, that scan grows without limit. It is the one unbounded search found, and it sits in a sketch.
- How reds are grouped: the queue orders rows by severity, then newest (`spirit/app/testicle/engine/script.js:143`), with no grouping by suite. A roll-up per suite exists (`:99`) and gives each suite one outcome, red or green, with no count and no trend. The top ten are per script. So stage 1 adds a count to an existing roll-up and a per-suite limit to an existing top ten.
- The two doubts in the suite list: `app/any/appTreeRules` registers its four tests with `test.over`, which the first count missed, so it is a real suite. It reads the whole tree and now stands in "real work to fix" in the table above. The severity 2 in `any/titleRules` was a misread of a comment. No test carries it.

### What the plan does not cover

The review gate (RC1, RC2, RH1 to RH4) is checked daily and is separate. Security findings in the sketches still count while they ship. The plan gives no dates, since each stage waits on a decision that is Andy's.

## Andy's to decide

These are the points where the tree does not say what the rule is. Each answer turns into one line of the rule and one whole-tree test.

1. **Where does a helper live?** Partly settled by Andy, 2026-12-03. Every `script.js` has a folder of its own, because the folder is its slot in the spirit object: that is what lets `spirit.requireScript` mirror the disc with no two scripts colliding on a name. So a helper on disc is simply a folder with one script, and needs no kind of its own. There are two sorts of helper: those on disc, each in its folder, and the functions built into the spirit object itself (the trunk). The exceptions are script sets taken from elsewhere, which keep their own layout: `codeMirror`, `chokidar`, `readdirp`. Still open: whether a helper's place in the tree should say whose it is (`spirit/relayAuth/` or `spirit/relay/auth/`), and the written list of what the trunk may hold.
2. **Is one call door the mirror, or should the call be a URL too?** Today every call goes to `POST /spirit` with the branch and verb in the body. The alternative is `POST /spirit/contact/label`, where the route is the path as well.
3. **How large may one script be?** If a branch's code belongs in its own folder, the four large files are the main work. If the node's server may stay one file, say so, and they are not a break.
4. **Which root documents stay?** `AGENT.md` is the truth about the system by `CLAUDE.md`. The rule could live there, or in one new page that `AGENT.md` points to, with a per-branch `AGENTS.md` as the only other doc.
5. **Are a doc's paths checked like code?** If yes, a dead path in any `.md` or comment is a red, and the 27 dead paths in the root docs become the first queue.
6. **What is `spirit/app/`'s own shape?** Whether `adapter`, `client`, `manager` and `server` there are parts of the app branch (fixed names, like `client/` in every branch) or helpers that need another home.

Two more follow from the folder-as-subset reading:

- **What does each feature mean, exactly?** One line each for `server/`, `client/`, `engine/`, `element/`, `cgi/` and `type/`, so that a folder's contents can be checked against it and a new branch type is only a new selection of them.
- **What does the plainest folder do?** A folder with none of the features: a scoped file view, a status page, or nothing until asked. This is the base case every other folder extends.

## How this was checked

Read-only, on master `9b0caf3d` (2026-12-03). Nothing was run against a node and nothing in the tree was changed.

- Folder kinds: for each folder directly under `spirit/run/spirit/`, whether it holds `script.js`, `AGENTS.md`, `test/` and any `<verb>.json`.
- Routes: the path comparisons in `spirit/server/script.js`, `spirit/server/app/script.js` and the relay's server and processor.
- Dead paths: every `spirit/...` file path written in a `.md` file, checked against the tree. Root docs 27 of 49; the `.md` files inside the tree 175 of 1,249.
- Unused scripts: 2 of 326 product scripts are named by no other file; 33 more are named only by tests, most of them loaded by convention (a branch's `server/`, a type).
- Not measured: functions that are never run. That needs the suites run with coverage on, and is the next step if this page is accepted.
