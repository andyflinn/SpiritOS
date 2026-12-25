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

## A relay's cache (goal/G49.25)

The box: *"if spirit.IS_RELAY, the fs cache will cache branch and app folders only"*; Q6, *"does the cache hold only
spirit/<branch>/ and spirit/app/<name>/ folders with what is under them"*, Andy: *"spirit is always loaded."* The watcher on a scratch copy of the
run folder, as a node and as a relay (spirit.IS_RELAY true before it starts). Which folders are trunk branches and apps is
the node tree's own flags. As a relay: spirit/script.js is held; every path at or under each trunk branch and app folder is
held; every path outside spirit/ is held (box v12: *"it will still cache everything outside of run://spirit/"*); nothing else is, not a file of a trunk folder that is neither, which the node's tree holds.

spirit/relay, planted with the branch mark: as a node never marked a branch (box v16), as a relay marked one.

As a relay an app server is marked neither an app nor a branch (Andy: "a node, when spirit.IS_RELAY will not mark app servers as app or branch, too much weight."); a cgi-style app, the job engine's one-shot app, keeps the marks the node gives it ("cgi-style servers like spirit.app.icon will still be allowed"), unless it lies inside an app server's folder, which a relay holds nothing of (Q12 below).

Q12, Andy: "As a relay the cache must carry all branches and apps, EXCEPT app servers.": as a relay nothing at or under an app server's folder is held; every other branch and app path is.
