# spirit/app/chat/script.js

The interface of the branch chat: every verb its server serves, each argument with its rule. goal/G43.31, the box: *"chat/server/server.js ... its verbs as api.js lists them"*, and *"The branch name is the folder's: chat ... the verbs are chat.<verb>"*.

## How it is tested

Read from the disc; then on a scratch node of its own with the app switched on, the node's own answer for the branch and every listed verb asked as the owner asks it on loopback.

## Requirements

- It lists its verbs, `line.write`, `line.receive`, `chat.read`, `chat.search` and `chats.search` among them, and requires nothing but spirit.js, its companion `client/script.js` and the five verbs' description (goal/G49.68) (Andy's rule: "every api.js requires it's companion data.js").
- `spirit.verb {branch: spirit.app.chat, which: ''}` names every verb of this file; `spirit.verb {branch: chatClerver, which: ''}` answers none (goal/G49.45).
- Every verb it lists is a verb of the node as `chat.<verb>`: none answers no-such-verb.

## What its test must try to break

- A verb it lists that the node does not serve under chat; the old branch name still answered.
- A call missing an argument its rules require (`chat.read` with no peer, `line.write` with no to), or carrying one they do not list, let through: each is refused 400.

## Chat in the new format (goal/G49.33)

The box: *"chat is an app server with a face, as the agent was (G49.30): it moves the same way."* Judged from the run folder, so
this suite says the same wherever it stands:

- each of the box's moves done, nothing left at its old place: `chat.json` to `manifest.json`, `server/server.js` to
  `engine/script.js`, `chat.js` to `server/script.js`, `data.js` to `client/script.js`, `api.js` to `script.js`, `element.js` to
  `element/script.js`, and each test with its script;
- its verb files and `AGENTS.md` stay;
- its `manifest.json` is icon 💬, label Chat, intrinsic false, and nothing else;
- `spirit.isAppPath` takes it for a new-format app, `spirit.isBranchPath` for a branch;
- its own type `chatWho` stands in `type/string/chatWho/`, with its test, and no longer in `spirit/type/`;
- no production file names its old paths.

The interface judged is `script.js`; its requires are the spirit object, however written, its companion client and `spirit/server/app/verbs/script.js`.
