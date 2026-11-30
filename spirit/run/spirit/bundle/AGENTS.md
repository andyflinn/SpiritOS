# spirit.bundle: the node's bundles

The `spirit.bundle` branch holds the node's bundles: each a named set of paths, granted at once, owned by the node or by an app server, known by its owner and label. One of the auth tables, each a branch of its own since goal/G49.21, with the same four verbs: search, get, add and delete. What a bundle holds is the `spirit.bundle.entry` branch's, in `entry/`: one row per bundle and path, a branch's path or a branch's and one verb. No number names a bundle or an entry (goal/G49.39).

Its handlers are the node's gate's, `spirit/grant/auth/script.js`. Every verb has its <verb>.json beside script.js, its arguments as script.js declares them, each checked by its spirit.type (goal/G49.21, box v25).
