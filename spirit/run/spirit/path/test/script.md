# spirit/path/script.js — its own test

The one place where a file or folder is judged by its full, normalized name (goal/G49.74). Andy, 2026-12-18: *"IF THEY'RE
CHECKED IN MORE THAN ONE PLACE, the belong in spirit/path/script.js"*, *"use camelCase fucntion names!"*. Name-only, so it
needs no fs and loads on the node and in a page; a change here re-tests only its callers, not every script, which is why
it is not part of `spirit/script.js`.

- `isVendored`: inside one of `VENDORED_FOLDERS` (chokidar, readdirp, codeMirror, markdownIt), matched by whole folder
  names, from the run folder or a full path, `/` or `\`. `VENDORED_FOLDERS` is the list alone: a path is judged by `isVendored` only, one name for one function (goal/G49.75).
- `isStateFolder`: `state`, `app-state`, `.git`; `inStateFolder`: one of them on the way to the file.
- `isUnderTest`: below a `test` folder, any depth. `isSuite`: directly in one (an own test); a rule module deeper below
  `spirit/testicle/test/` is under test but no suite. `isTestState`: a `.json` in a test folder.
- `scriptsNamedIn(text, file)`: the scripts of the tree a script's code names by a written full spirit path, a relative one left out (requireScript takes only full paths), constants and lists included, test files kept, its own name left out; testicle takes a script's requires from it (goal/G49.75).
- `ownTestOf` / `fileOfOwnTest`: a script and its own test, both ways.
- `ownDocOf` / `ownRecordOf`: a script's own spec, `test/<name>.md`, and its record, `test/<name>.json`, whatever the script is called; `fileOfOwnRecord` turns a record back into its script.
- `runnerKind` / `isRunner`: `spirit/testicle/run/<kind>/script.js`, also as a stand-in copy under `STAND_IN`.
- `isTool` (`TOOLS`): testReport, testModule, headLessChrome. `isSpecial` (`SPECIAL`): scriptClassify.
- `isStarter` (`STARTERS`): spirit/server/script.js and spirit/console/script.js, the two scripts a person starts and the only ones that load spirit/script.js themselves (goal/G49.75).
- `startArgs(script, args)`: how any other node process is started, `['spirit/server/script.js', '--run', script, ...args]`, every argument a string; the one place that says so.
- `startsNode(commandLine)`: whether a process's command line runs the server script as a node or relay, not with --app or --run; a line where node runs code given with -e, --eval, -p or --print is none, though the server's path stands among its arguments (Andy, 2026-12-25, Q126: "yes"); a test counting the nodes a run started counts these.
- `isStarted(script)`: whether `script`, a full spirit path, is the one --run started, read from `process.argv[1]`, also when it is the stand-in copy under `STAND_IN`. A script that acts only when started asks this, not `require.main`, which under --run is the server script.
- `isProduction`: a `.js` that is none of: under test, vendored, in a state folder, a runner, a tool, the special one.
- `inRun`: inside the run folder; no `..` step, not absolute, not empty.
- `isScript`: a `.js` in the run folder that is not under test, not vendored and not in a state folder; runners, tools
  and the special one are scripts (the classifier and the general runner take them all).
- `isCognitiveJob`: a job file directly in a `cognitive/job` folder.
- `STAND_IN`: the folder testicle's debug mode makes in its own branch, named temp, for its stand-in copies; it stands only while testicle runs.
