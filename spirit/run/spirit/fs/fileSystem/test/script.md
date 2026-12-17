

## The noPreferences part: the node writes no preferences.json

goal/G43.17. Its test, once `./fileSystem-noPreferences.js` (in spirit/test/ then), is a section of `./script.js`: a real node on a scratch copy of the tracked files.
`spirit/fs/fileSystem/script.js` held `preferences.json` as the node's one writable root file (`WRITABLE_ROOT_FILES`) until 7bfb9514,
so what the node writes is judged beside it (goal/G43.28; moved from the old nodeSettings-noPreferences test of spirit/test).

Andy: *"i want to remove that information and all the code that references it, gone."*, *"go do it!"*

### Requirements

- The node writes no `preferences.json`: a scratch node comes up, and its run root holds none. A node that does not come up is red, never a vacuous green.

## The vendoredFolders part: one list of vendored folders, in fileSystem.js

goal/G43.25, once the fileSystem-vendoredFolders test of spirit/test, now a section of `./script.js`: `spirit/fs/fileSystem/script.js`'s part.

Andy: *"can we hide those suckers in spirit/jobs/ for now? without the damn node_modules container?"*

The tree is read as it is. No node and no port are used.

### Requirements

- fileSystem.js exports one list of exactly spirit/fs/chokidar, spirit/fs/readdirp and spirit/element/codeMirror.
- The node's file scan lists nothing inside them.
- Vendor code is "servable but not writeable" (Andy, Q1): a file of each of the three folders is servable, and fileWritable refuses it.
- No code skips node_modules by its own name: every walker reads that list. That is `spirit/testicle/test/any/vendoredRules/script.js`'s rule of every file (goal/G47.1), once a list here of the walkers at commit 2fb29140.

The move of chokidar and readdirp itself is the vendoredLibraries part of `./job.md`.

## No link and no second name reaches spirit/state/ (goal/G49.42)

Andy: *"pleas make sure that the run tree outside run://spirit/ cannot have files that reach spirit/state/ by referencing
http-paths like ../../spirit/state/....."*; to cw's *"never serve or read a file that has a second name"*: *"Can add the refusal"*.

In a scratch tree of its own (scratchTree), the module required there in a process of its own, a secret planted in that
tree's `spirit/state/`. Nothing is written into the checkout.

### Requirements

- Through a link outside `spirit/` to `spirit/state/` (a junction, which a plain Windows user may make) saveFile answers `ok: false` and writes nothing into `spirit/state/`.
- A read no longer looks for links or second names (Andy, 2026-12-17: *"i don't think sym links should be allowed in SpiritOS, it's too complicated. and doesn't work the same on different platforms."*): no verb of the node can make one.

## Everything on github is served, state is not (goal/G49.70)

Andy, 2026-12-15: *"fileServable MUST be adjusted to serve anything that can also be found on github. NOT spirit.state."*

### Requirements

- Every file of the tree is served to a browser, `spirit/server/` and every `server/` folder included, so a page can show a server's `test/script.json`.
- `spirit/state/`, `relay-state`, and a sidecar's own path stay refused.
- `fileServable` answers from the path alone and never touches the disc (Andy, 2026-12-17: *"fileServable is not allowed to touch disc. it can derive an answer from the input string easily."*, *"i don't think sym links should be allowed in SpiritOS"*). It is asked for every file row of every page that opens: the two trips to the disc per row held the node still for half a second per page on Windows.
- The tricks on a served name stay refused: an 8.3 short name, a trailing dot, `::$DATA` (wsl's red holds the tracked server files served; the tests that said a server folder is refused are gone).
