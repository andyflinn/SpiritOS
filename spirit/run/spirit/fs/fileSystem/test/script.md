

## The noPreferences part: the node writes no preferences.json

A section of `./script.js`: a real node on a scratch copy of the tracked files. `spirit/fs/fileSystem/script.js` holds
no writable root file for preferences, so what the node writes is judged beside it. There is no preferences
information, and no code references it.

### Requirements

- The node writes no `preferences.json`: a scratch node comes up, and its run root holds none. A node that does not come up is red, never a vacuous green.

## The vendoredFolders part: one list of vendored folders, in fileSystem.js

A section of `./script.js`: `spirit/fs/fileSystem/script.js`'s part.

The tree is read as it is. No node and no port are used.

### Requirements

- fileSystem.js exports one list of exactly spirit/fs/chokidar, spirit/fs/readdirp and spirit/element/codeMirror.
- The node's file scan lists nothing inside them.
- Vendor code is servable but not writable: a file of each of the three folders is servable, and fileWritable refuses it.
- No code skips node_modules by its own name: every walker reads that list. That is `spirit/testicle/test/any/vendoredRules/script.js`'s rule of every file.

## No link and no second name reaches spirit/state/

The run tree outside spirit/ cannot hold files that reach spirit/state/ by referencing paths like
../../spirit/state/..., and no file that has a second name is served or read.

In a scratch tree of its own (scratchTree), the module required there in a process of its own, a secret planted in that
tree's `spirit/state/`. Nothing is written into the checkout.

### Requirements

- Through a link outside `spirit/` to `spirit/state/` (a junction, which a plain Windows user may make) saveFile answers `ok: false` and writes nothing into `spirit/state/`.
- A read does not look for links or second names: symbolic links are not allowed in SpiritOS, being complicated and
  different from platform to platform, and no verb of the node can make one.

## Everything on github is served, state is not

`fileServable` serves anything that can also be found on github, and not spirit/state.

### Requirements

- Every file of the tree is served to a browser, `spirit/server/` and every `server/` folder included, so a page can show a server's `test/script.json`.
- `spirit/state/`, `relay-state`, and a sidecar's own path stay refused.
- `fileServable` answers from the path alone, derived from the input string, and never touches the disc. It is asked for every file row of every page that opens, so trips to the disc per row would hold the node still for half a second per page on Windows.
- The tricks on a served name stay refused: an 8.3 short name, a trailing dot, `::$DATA`.
