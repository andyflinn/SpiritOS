# spirit.bundle.entry: what each bundle holds

The `spirit.bundle.entry` branch holds the node's bundle entries: one row per bundle and path, the path a branch's (all of it, `spirit.fs`) or a branch's and one verb (`spirit.fs.read`). A bundle is named by its owner and label; no number names a bundle or an entry (goal/G49.39). A branch below `spirit.bundle`, loaded as one by the node, with the same four verbs as every auth table: search, get, add and delete.

An entry a wider one already covers is refused (already-in-bundle); a wider one takes out the narrower ones it covers; a path the bundle does not hold is refused not-in-bundle; a path no branch serves, no-such-branch.

Its handlers are the node's gate's, `spirit/grant/auth/script.js`. Every verb has its <verb>.json beside script.js, its arguments as script.js declares them, each checked by its spirit.type.
