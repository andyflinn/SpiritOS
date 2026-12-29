# The five verbs every app server has, described once

Its test is `./script.js`; the module is `../script.js`.

It is the one canonical description of the five built-in verbs: spirit.server.app gets this branch description module for them, and it is not a branch, nor detected as one.

## Requirements

- Its script.js lists `DEBUG`, `listener`, `remote`, `subscribe` and `unsubscribe`, and nothing else.
- Each has its `<verb>.json`, request and reply described by spirit.type paths.
- The arguments are the ones each verb takes today:
  - `DEBUG`: nothing, or `on`;
  - `listener`: `json`;
  - `remote`: nothing, or `id`, a node's key;
  - `subscribe`: `branch`, with `run` and `since` optional;
  - `unsubscribe`: nothing.
- It has no client script, so it is no branch.
