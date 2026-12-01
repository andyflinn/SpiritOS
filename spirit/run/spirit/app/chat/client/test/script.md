# spirit/app/chat/client/script.js

What a page knows of its chats (goal/G4.9 on). goal/G43.31, the box: *"The branch name is the folder's: chat"* (Andy: *"The BRANCH name (FUCK THE TERM "Branch"!!!!!!!!!!!!) is motherfucking <name> in spirit/app/<name>...."*), *"chatClerver goes everywhere: the cache is spirit.required.spirit.data.chat"*.

## How it is tested

In a window of its own beside the real spirit.required.spirit.data (`spirit/client/script.js`), which it writes into; the server's lines handed in as the node's stream hands them, jobs of module `spirit.app.chat` whose `app.line` is the line.

## Requirements

- **The branch is chat**: it makes the `spirit.app.chat` branch in the store, its reads at its client's path, `spirit.app.chat.client` (goal/G49.33: `data.js` to `client/script.js`), and no chatClerver branch; its lines live on a branch named chat.
- **A published line is kept** under its peer: `lines(peer)` oldest first, `line(peer, sent, seq)` finds one; its readers (`published(fn)`) are told after it is kept, fresh the first time; the same line again is told not fresh and kept once; a reader that went is told nothing more.
- **chats.search's answer** is kept by `keepChats`: one row per peer, found by `chat(peer)`.

## What its test must try to break

- A line in another job's publish (`spirit.app.desk`, or the old `spirit.app.chatClerver`) kept as a chat line; a line with no peer kept; one peer's lines mixed into another's.
- A row whose label is no record kept.
