# chat: Chat, for agents

Chats with peers: the lines the owner writes to a peer and the lines a peer sends, kept by its server.

- Its id is spirit.app.chat, its folder spirit/app/chat.
- It is a face, its tile in the shell; a server the node runs while the app is on.
- Switched on and off on the node, by app.active.

## Its verbs

- `chat.read`: One chat, by the peer's key. Its file: `chat.read.json`.
- `chat.search`: One chat searched, by the peer's key. Its file: `chat.search.json`.
- `chats.search`: The chats, newest first. Its file: `chats.search.json`.
- `line.receive`: A peer's line, posted by its chat server. Its file: `line.receive.json`.
- `line.write`: The owner writes to a peer, named by its key (the chat server matches no label). Its file: `line.write.json`.

Its interface, script.js, declares each verb's arguments; each <verb>.json describes it and lists them the same.

## For agents

An agent reads this file and the verb files with fs.load, by their path. Which verbs an agent may call is the agent app's gate, not this file's (goal/G47.4).
