# spirit/fs/server/script.js

The file watcher, the fs cache's one writer (goal/G49.15, box v16: *"The watcher leaves spirit/job/engine/script.js for the fs branch,
with the flags. job/script.js keeps the jobs and the app starts."*; *"the watcher lands in spirit/fs/server/script.js and is
required by the node"*). `start(rootDir, jobs)` answers its job.

## Where it lives

- spirit/fs/server/script.js is there and answers start; job/script.js names no chokidar, no folderFlags and no
  startFsWatcherJob; the node requires it by its path; it requires the live flag condition by its,
  spirit/fs/filter/live/script.js, and no api condition (goal/G49.38), and takes the branch and app marks from spirit.isBranchPath and spirit.isAppPath; no chokidar or readdirp folder is left in spirit/job/.

## The flags on a folder's row

On a scratch folder inside spirit/run, the watcher's rows, read from the fs dataset: a folder holding api.js and data.js,
the old branch shape, carries neither api nor branch (goal/G49.38); one holding script.js and client/script.js carries branch, not api; one holding script.js alone
carries neither; an app folder (its manifest.json and a face) carries app and is not live without a node.json; its
spirit/state/<name>/node.json written active true makes it live, changed to active false not live again.

## No run://node_modules/: chokidar and readdirp in spirit/fs/

goal/G43.25, moved with the watcher by goal/G49.15. The two libraries sit in `spirit/job/`, job.js's own folder, and job.js is the user that brings them.

Andy: *"can we hide those suckers in spirit/jobs/ for now? without the damn node_modules container?"*

The tree is read as it is. The watcher runs in a child process on a scratch folder inside spirit/run, removed afterwards. No node and no port are used. The tree before the move is commit 2fb29140, which holds spirit/run/node_modules/. A suite tree holds no history (lab's snapshot repo), so the test carries what it needs of that commit: the sha256 of each of its 12 files, line ends made plain, and the old line 6 of chokidar's index.js. Today's index.js with that line put back must hash as it did then, which proves both what line 6 was and that no other line changed. The old check that the commit lists exactly those 12 files is gone with git: the table names them (goal/G49.75).

### Requirements

- **Both folders move whole.** All 12 files of chokidar and readdirp are in git under spirit/fs/chokidar/ and spirit/fs/readdirp/. Each file is byte for byte as it was, except chokidar's index.js. Each folder keeps its package.json and licence. spirit/run/node_modules/ is gone from the disk and from git.
- **chokidar finds readdirp by path.** index.js:6 imports from "../readdirp/index.js". No other line of index.js changes, and nothing in it names readdirp by name.
- **The watcher is one recursive watch on its folder** (goal/G49.75, Andy: *"WHAT IF ALL nodes AND relays watch ONE folder, the run:// folder"*), the platform's own fs.watch, no longer chokidar. No script does require("chokidar") by name. Its checks hook that watch and begin once start has returned (Andy's yes to Q114, 2026-12-25).
- **The file watcher works as before:** the node's fs-watcher job hears a file made in its folder as a createFile.
- **The core flag is kept on the file list** (goal/G47.1; Andy: *"stick that flag on the fucking file list, then you have to
  check each file once with isCore()"*): the fs-watcher job on the run folder, its tree asked twice, reads no app's
  manifest from disc; spirit/script.js comes with core, the face of an app whose manifest says intrinsic false
  (the first found in the checkout, none named) without. The flag follows an app's manifest: on a lab node reset to the files under test (goal/G47.3), a planted app
  zzKept whose manifest says intrinsic false has its face without core; the manifest changed to intrinsic true, its face comes
  with core; changed back, without again.
- **No old format, no old branch shape** (goal/G49.38): on the run folder's scratch copy, a folder of the old app format
  (`<name>.json`, `<name>.js`, `api.js`, `data.js`, `element.js`) is marked no app, one of the old branch shape (`api.js`, `data.js`,
  no `script.js`) neither api nor branch, and no folder of the tree is marked api.
- **No file names spirit/run/node_modules.** That covers the .gitignore exception and the two installers.

deskClient's use of the library was the chokidar part of its server's spec, deleted with deskClient on 2026-11-21 (`6867211cf`); fileSystem.js's one list of vendored folders is the vendoredFolders part of `./fileSystem.md`.

## A relay's cache is a node's (goal/G49.75)

Andy, 2026-12-25, on Q122: *"now that the relay caches ALL files like any other node, the related assertions MUST ALSO BE A SINGLE SET"*, *"IT BETTER FUCKING WELL BE THE EXACT SAME FUCKING CODE IT CHECKS"*. This replaces the relay cache of goal/G49.25 (a relay holding only branch and app folders, app servers neither apps nor branches, Q12's app servers left out, spirit/relay no branch on a node).

- The file server holds no case of its own for a relay: a node and a relay run the same code and keep the same tree.
- The watcher on a scratch copy of the run folder hands its tree once: spirit/script.js, a path outside spirit/, a file of a trunk folder that is neither branch nor app, spirit/relay marked a branch, and an app with a server of its own marked an app like any other.
