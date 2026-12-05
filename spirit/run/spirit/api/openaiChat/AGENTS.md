# openaiChat: chat completion in the OpenAI shape

An api: a call goes out to a provider through the node's proxy, by a pairing of spirit.provider.offer.

- Its id is spirit.api.openaiChat, its folder spirit/api/openaiChat.
- Listed only while it has a default pairing; the owner's alone.

## Its verbs

- `complete`: One chat completion; the body is the OpenAI request, its model in it, sent as given. Its file: `complete.json`.
- `models`: The model list of a pairing's provider, as the provider sends it. Its file: `models.json`.

Its interface, script.js, names its verbs; each <verb>.json describes its request and reply.

## For agents

An agent reads this file and the verb files with fs.load, by their path.
