# spirit/app/desk/script.js

The desk server's interface (goal/G32.3): every verb the desk serves, each argument with its rule, written to
spirit.js's standard (`'?'` after a rule makes it optional). The node answers this text to `api {branch}` and maps it to
its name; the spirit object checks every call against it before the call leaves (`spirit.checkArgs`). Written by hand from
the handlers (Andy, 2026-10-22: "request validation worth a damn?").

## Requirements

- It exports `{ verbs }` and nothing else: it names no branch of its own.
- Each verb's arguments are a plain object; each rule is one of spirit.js's rules (`spirit.ruleNames`), with `'?'` optional.
- DEBUG is appServer's, not listed.
- **Every verb listed is served**: a handler in desk.js's verb table. `subscribe` and `unsubscribe` are not its own:
  the app server has them, described in `spirit/server/app/verbs` (goal/G49.68).
- An argument is required wherever the handler needs it, optional only where the handler lets it be left out; the rule
  is the tightest every value the handler takes still passes:
  - `''` is a real value for `box.write` text, `chat.search`'s filters (all sent), `check.add` words and test,
    `press.start-design` id (a start with nothing open).
  - Optional: `item.status` tone.
  - `box.write` version is a number; `items.search`'s three flags are booleans.
  - `item.add` takes a goal and a title, its title passing the label rule, and `blocks`, the goal or item the new one
    blocks, left out or given (goal/G49, the plunger).
- An argument a verb does not take is refused (no-such-argument).

## One verb per press (goal/G49.50, box v2)

*"No verb switches on an argument. Each action is its own verb, its request and reply declared field by field in its own
verb file"*; *"The old verbs go, with no alias"*.

- `press.go`, `press.go-all`, `press.done`, `press.reopen`, `press.close`, `press.bring-back`, `press.abandon`,
  `press.start-design`, `press.end-design`, `press.design-complete` and `press.make-current` are each listed, each with
  its file, described, its request `id` alone and its reply `change` alone; `what` is no argument of any.
- `press.start-design` takes an empty id.
- The verb `press`, `press.json` and the type `deskPress` are gone.

## What its test must try to break

- A rule spirit.js does not know (the call would be refused before it left, for every caller).
- A verb listed that the server does not serve.
- A `''` the handler takes refused by a rule too tight (`id` where `text` is meant).

## Found while reading, not asserted

The other direction of "a verb added to the server is added here": desk.js serves `item.rules.add` and
`item.rules.remove`, which this file does not list, and its `rule.add` and `rule.version` take an optional
`autoAttach` this file does not list. The test does not assert it, since the current code would go red.

## Rules go out of Desk (goal/G47.4, box v36)

Andy: *"Next we kill rules from desk. nobody observes them"*, *"are we ready to strip rules out of desk now?"*, *"go!"*.

- None of the seven rule verbs is declared (rule.add, rule.draft, rule.get, rule.version, rules.search, item.rules.add,
  item.rules.remove); the rules.search and rule.add checks go.

## The desk cut (goal/G48.8)

Andy: *"get rid of the fucking bubbles"*; all signoff logic goes; the profiles: *"no, they go"*; *"get rid of all item.files
logic"*; *"get rid of all item.checks verbs and their logic"*; *"get rid of \"seen\" verbs"*; *"get rid of all phase logic"*;
*"get rid of block unblock"*; *"get rid of claim"*; and of the gates, *"get rid of all the fake regulation in desk"*. Q7:
check.add and check.set *"fine, keep those"*.

- None of the 26 cut verbs is declared: agent.state, agents.search, signoff, profile.get, profile.set, box.take,
  box.release, item.take, item.release, line.take, item.files, item.files.add, item.files.remove, item.files.search,
  item.checks.search, seen.get, seen.set, phase.take, phase.may, phase.done, claim, work.open,
  item.claims.search, block, block.targets, unblock. Their argument checks go.
- check.add and check.set are still declared, for the red Qs; item.checks stays too (Q8, Andy: *"whatever you want"*).

## Desk in the new format (goal/G49.34)

The box: *"desk is an app server with a face, as the agent (G49.30) and chat (G49.33) were: it moves the same way."* Judged from
the run folder, so this suite says the same wherever it stands:

- each of the box's moves done, nothing left at its old place: `desk.json` to `manifest.json`, `server/server.js` to
  `engine/script.js`, `desk.js` to `server/script.js`, `data.js` to `client/script.js`, `cacheRules.js` to
  `client/cacheRules/script.js`, `api.js` to `script.js`, `element.js` to `element/script.js`, its two elements' scripts to their
  `script.js`, and each test with its script;
- its two elements hold no manifest: `element/desk/desk.json` and `element/deskDetails/deskDetails.json` are gone, and
  `spirit.isAppPath` takes neither element for an app;
- its verb files, `AGENTS.md` and `element/desk/DATA_STRUCTURES.md` stay;
- its `manifest.json` is icon 🧵, label Desk, intrinsic false, and nothing else; `spirit.isAppPath` takes it for a new-format
  app, `spirit.isBranchPath` for a branch;
- the app header, desk's alone, stands in `element/appHeader/` with its test, and no longer in `spirit/element/`;
- its eight own types, box, chatScope, checkKind, checkState, deskId, deskIdSelect, paragraphSelect and statusTone,
  stand in `type/string/<name>/`, each with its test, and no longer in `spirit/type/`;
- no production file names its old paths.

The interface judged is `script.js` once it is there, `api.js` before; the server read for its handlers is `engine/script.js`
once it is there, `server/server.js` before.

## A job's reply is wrapped, and Desk writes it (goal/G49.51)

The box, point 10 and the verbs: *"spirit.app.desk: a new verb chat.reply {id, answer: {head, reply}} -> {change}, its fields
declared in its verb file"*, *"chat.add itself is unchanged"*. The interface lists `chat.reply` with its own `chat.reply.json`
declaring `id` and `answer` holding a `head` (`job`, `model`, `provider`, `mode`, `why`, `startTime`, `executionTime`,
`tokensIn`, `tokensOut`) and a `reply`, and answering `{change}`; `why` and the two token counts are optional, for they are
left out when there is none. An answered, a not answered and a cut short reply pass; a mode of any other word, a `startTime`
that is no ISO 8601 time, an `executionTime` or token count that is no whole number of at least 0, and a call with no
`answer`, no `head` or no `reply` are refused. `chat.add`'s request stays `id` and `text`.
