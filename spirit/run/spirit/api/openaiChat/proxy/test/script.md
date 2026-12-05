# spirit/api/openaiChat/proxy/script.js — its own test

What the chat api's verbs ask, in the OpenAI shape: `request(verb, args, settings)` answers `{ path, method, headers,
body }`.

- `complete` posts the caller's body as given, as JSON, to `/chat/completions`.
- `models` gets `/models`, with no body.
- The path is under the provider row's url, never a host, and no key is put in by the api.

## What its test must try to break

A body changed on its way; a model added; a host in the path; a key in the headers.
