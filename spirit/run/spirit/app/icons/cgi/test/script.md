# spirit/app/icons/cgi/script.js, the Icons app's one file

The Icons app: a face and an api, run by the node per request, with no process of its own (goal/G43.19). The
test of `../icons.js` is `./icons.js`.

Icons is an app with a face and an api, and no process of its own: a small app does not cost the node a process. For an
app with `shell.mount` true and `node.mount` false or missing, but with an api and a data script, the node runs
`spirit/app/<name>/<name>.js` with the request, like a cgi script, instead of routing it to a server, and that process
lives only as long as the request. Icons publishes like any other server. Its add row (G41.27) is
`[➕] [an icon:paste] [keywords, comma separated][Add]`.

A scratch node of the tracked files with Icons switched on, and a real Chrome on its face page; neither Andy's node nor
an agent's is touched. Its verbs are read from its own `api.js`, the face found by its add row's words, so no name is
guessed. What is written is read from the disc, what runs from the machine's process list.

## Requirements

- **Its files**: `api.js` at the app's top with no `api/` folder, `data.js`, `icons.js`,
  `icons/server/server.js`, `browserIcons.js`. `icons.json` keeps node mount false and shell mount true.
- **One file the node and the page load**: `icons.js`, run in node, does `require('./server/server.js')`.
  Neither `icons.js` nor `browserIcons.js` mounts through `spirit.shell.activateApp`, nor writes through the fs branch.
- **No process of its own**: switched on and idle, nothing runs `icons.js`; after the branch list, an Add, or
  five Adds, its run has ended.
- **The node's lists name it**: `spirit.branch` holds the icons branch, and `spirit.verb` names every verb of its
  interface (goal/G49.45).
- **One job, open while it is on**: `spirit.app.icons`, the same job after its runs.
- **Its tile opens its face**: the add row, ➕, an icon to paste, its keywords, comma
  separated, and Add.
- **An Add through it is a run, ended**: it writes the icon into `spirit/state/app/icons/data/iconSet.json`, and no
  `icons.js` runs after; after the runs it is the same job, `spirit.app.icons`, still open.
- **Switched off**: `icons.<verb>` answers `app-not-served`, the branch list holds no icons branch, its job is no
  longer open, nothing runs. Switched on again, its branch is back with no restart of the node.

What the face does is `./browserIcons.md`'s, what the table holds `./server/server.md`'s, what a page keeps `./data.md`'s, the
interface `./api.md`'s.

## What its test must try to break

- Five Adds at once: all five land, what was there stays,
  and never two runs of `icons.js` at once. A run must have been seen, by the process list or by two pids the job `spirit.app.icons` names, or the count judged nothing.
- A page writing `spirit/state/app/icons/data/iconSet.json` itself is refused, and the set stands.
