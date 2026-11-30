# spirit/app/chat/server/script.js

The chat app, laid out as Desk is. goal/G43.31, the box: *"chat.json: identity icon 💬, label "Chat", not intrinsic; shell.mount true, with a tile; node.mount true, because the server runs on the node"* (Andy: *"app icon remains the same. manifest shows node:mount AND shell:mount"*), and *"chat.js is the one file the node and the page load"* (Andy: *"chat.js splits between browser and node.... the usual pattern"*): *"In node it requires chat/server/server.js. On a page it brings element.js and draws it."*

## How it is tested

Its json and code read from the disc; then a scratch node of its own with the app switched on: the process the node runs for its job, `spirit/app/chat/server/script.js`, and its tile in a real Chrome, opened as a user opens it.

## Requirements

- `manifest.json`, flat (goal/G49.33): an icon, today 💬 (an icon; which one is Andy's and not tested, goal/G47.1), label Chat, not intrinsic, and no `shell` or `node`: its folders say what it is (`spirit.appParts`): `element/script.js` its face, so the shell mounts it; `server/script.js` its server, with its `script.js` and `client/script.js`, so the node runs it, and `spirit.isAppPath` takes it.
- `server/script.js` loads `spirit/app/chat/engine/script.js` for the node, `element/script.js` stands for a page, and the server script draws nothing itself.
- Switched on, its server answers `chat.chats.search`, and the process the node runs for the job `spirit.app.chat` is `spirit/app/chat/server/script.js`.
- Its tile shows Chat and 💬, and opens the chat with its input; the page throws nothing.

## What its test must try to break

- A manifest that loses its icon, or a face or server that is not there; a server script that draws itself or reaches the old shell.
- A node that runs some other file for the app; a tile that opens nothing.
