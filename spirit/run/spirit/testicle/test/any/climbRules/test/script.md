# The climb rules module

goal/G49.75. Its test is `./script.js`; the module is `../script.js`.

Andy: *"all node scripts EXCEPT the server script (initial loaders of spirit/script.js) MUST FUCKING USE spirit.requireScript()"*; *"cgi and app servers ALL need spirit/server/app so they themselves have no fucking business 'climbing'"*; *"if it's part of the product, it better act like part of the product"*.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`, resource `none`, own `false`, and the two judgements it checks with, `loadsCore` and `climbs`. It applies to every `.js` file.
- *"no script but spirit/server/script.js and spirit/console/script.js loads spirit/script.js itself"*: a script is red when one of its `require` calls loads `spirit/script.js`, by a relative path that leads there, a joined path ending in `'spirit', 'script.js'`, or a string holding `spirit/script.js`. The two starters are the ones `spirit/path`'s `isStarter` names. Every other node process starts as the server script with `--run` and its script after it (`spirit/path`'s `startArgs`), so the spirit object is there before the script's first line.
- *"no script but spirit/script.js climbs from its own folder to the run folder"*: a script is red when it builds a path from `__dirname` and `..`, or `require`s a path starting `../`. `spirit/script.js` climbs, to find the run folder it hands out; the two starters climb only to load `spirit/script.js`, and a starter climbing anywhere else is red.
- Both judge the script's code alone: a `require` or a `__dirname` path written inside a string the script plants is neither a load nor a climb.
- Handed a script, it judges that script; handed none, every `.js` file under `spirit/` on disc, product and test alike, the vendored folders, state folders and testicle's stand-in folder left out. A script not on disc, or a tree with no script, is not judged.
- The test plants scripts in a temp folder and builds the words it plants from pieces, so the rule finds nothing in its own test.
