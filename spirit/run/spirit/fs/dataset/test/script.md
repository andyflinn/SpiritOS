# spirit/fs/dataset/script.js — its tests

spirit/fs/dataset/script.js is the one entry for a node process that wants the fs dataset: it wraps
spirit/fs/client/script.js and, in a child process, adds the followStream call opaquely. A caller never knows how the
dataset is created or updated. On the node's main process, chokidar writes straight into
spirit.required.spirit.data.fs; job.js keeps no tree of its own (fsTree). spirit.js knows nothing about fs streaming.
A folder's row carries `branch` and `app` flags and no api field: a folder is an app by its manifest alone, a file is
always app false, and both flags are set by the one writer of the dataset on the folder's row whenever a file that
decides them comes or goes in it.

On a scratch node of lab's. A caller in a child process of that node requires spirit/fs/dataset/script.js and nothing else:

- spirit/fs/dataset/script.js exists;
- the caller holds the whole tree in spirit.required.spirit.data.fs, marked complete, without calling followStream itself;
- spirit/app/testicle (script.js, client/script.js and manifest.json) is a row with app true and branch true, and no api field;
- spirit/app/desk (manifest.json) is a row with app true;
- spirit/fs (script.js and client/script.js, no manifest) is a row with branch true and app false, and no api field;
- a folder of the old shape, api.js and data.js with no script.js and no manifest, planted in the scratch tree since none
  is left in the real one, is a row with branch false and app false, and no api field: the old shape carries no api mark;
- spirit/app/job (manifest.json, no job.js) is a row with app true: a folder is an app by its manifest alone, and
  testicle checks the validity of an app's json;
- a file, spirit/app/desk/server/script.js, is a row with app false and no api field;
- a folder planted while the caller follows, gaining script.js and client/script.js, turns branch true in its dataset, and
  turns branch false again when its client/script.js goes;
- job.js keeps no tree of its own (no fsTree in its code);
- spirit.js names neither followStream, spirit/fs/client/script.js nor spirit/fs/dataset/script.js.
