# The five verbs every app server has, described once

goal/G49.68. Its test is `./script.js`; the module is `../script.js`.

Andy: *"there can only be one canonical data set for that."*, *"spirit.server.app only gets a branch DESCRIPTION module for the build in 5 verbs. it will NOT be a branch or detected as such"*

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
