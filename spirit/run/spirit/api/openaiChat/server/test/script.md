# spirit/api/openaiChat/server/script.js — its own test

`verbs(node)` answers `complete` and `models`, each handing the call to the proxy and writing its answer as it comes.
Asked on a scratch node, since the proxy is a process of the node's.

- Both calls reach the provider and answer `{status, body, finished}`.
- A call the branch's own script does not allow is refused and reaches no provider.

## What its test must try to break

A verb not mounted; a bad call sent on; an answer reshaped.
