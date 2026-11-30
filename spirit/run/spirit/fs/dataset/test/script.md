# spirit/fs/dataset/script.js — its tests (goal/G49.1, step 1)

The box: step 1 is migration scaffolding only; *"spirit/fs/dataset/script.js is the one entry for a node process that wants the fs
dataset: it wraps spirit/fs/client/script.js and, in a child process, adds the followStream call opaquely. A caller never knows how
the dataset is created or updated"*; *"on the node's main process, chokidar writes straight into spirit.required.spirit.data.fs; job.js's
own tree (fsTree) goes"*; *"spirit.js knows nothing about fs streaming"*; and of the rows, *"api folders are marked with a
boolean api:true, if they contain api.js and data.js, api:false for all files and folders without data.js or api.js"*,
app folders *"app:true if they contain a manifest ... <name>/<name>.json AND <name>/<name>.js"*, files always app:false,
and *"both flags are set by the one writer of the dataset ... on the folder's row, whenever api.js, data.js or a manifest
in it comes or goes"*.

On a scratch node of lab's. A caller in a child process of that node requires spirit/fs/dataset/script.js and nothing else:

- spirit/fs/dataset/script.js exists;
- the caller holds the whole tree in spirit.required.spirit.data.fs, marked complete, without calling followStream itself;
- spirit/app/testicle (script.js, client/script.js and manifest.json since goal/G49.36) is a row with app true and branch true, and no api field (goal/G49.38: the api mark went);
- spirit/app/desk (manifest.json, since goal/G49.34) is a row with app true;
- spirit/fs (script.js and client/script.js, no manifest) is a row with branch true and app false, and no api field;
- a folder of the old shape, api.js and data.js with no script.js and no manifest, planted in the scratch tree since none is left in
  the real one (goal/G49.34), is a row with branch false and app false, and no api field: the old shape's api mark went (goal/G49.38);
- spirit/app/job (manifest.json since goal/G49.32, no job.js) is a row with app true: a folder is an app by its manifest alone (Q1, Andy:
  *"yes. testicle already checks validity of an app.json"*);
- a file, spirit/app/desk/server/script.js, is a row with app false and no api field;
- a folder planted while the caller follows, gaining script.js and client/script.js, turns branch true in its dataset, and
  turns branch false again when its client/script.js goes;
- job.js keeps no tree of its own (no fsTree in its code);
- spirit.js names neither followStream, spirit/fs/client/script.js nor spirit/fs/dataset/script.js.
