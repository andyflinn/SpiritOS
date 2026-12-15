# The code-read rules module

goal/G49.58. Its test is `./script.js`; the module is `../script.js`, run by `spirit/testicle/run/none/script.js`.

Andy: *"ALL, NO FUCKING PRODUCTION CODE READS FUCKING PRODUCTION CODE!"*; *"ALL, A PRODUCTION SCRIPT READING A FUCKING PRODUCTION SCRIPT HAS FUCKING BEEN FORBIDDEN FOREVER FUCKING ASSERT IT!!!!! INCLUDING FIXING ANYTHING THAT DOES IT."*; Then *"kill the whole spirit/devtool/ folder, remove the exception in the test"*. The box: *"no production code reads production code (never opens a production .js file as text to search or parse it; loading and serving stay). Forbidden forever: the test asserts it, whatever does it is fixed."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- `checks(scriptPath, tools)` says one test, *"no production code reads production code"*. Given a script, it judges that script; given none, every production script the repository tracks, one row under each that reads production code.
- A production script is a `.js` file outside any `test` folder and outside the vendored libraries. Tests are not production: they may read code.
- A script reads code when its code (comments left out) opens a `.js` file as text: `readFileSync`, `readFile` (callback or promise), `createReadStream`, `openSync`, or the page's `loadFile`, whose file is named as a `.js` file, by a literal, by its parts (`'cgi', 'script.js'`) or by a variable it set to one, or is an app's `cgi`/`element`/`server` script.
- Loading (`require`, `requireScript`) and serving a file are not reading it as text. A `.json`, `.md` or data file read is not code. A comment that names a read is not a read. A file named after a script with its `.js` stripped (`basename(script, '.js') + '.md'`) is that other file, not the script.
- There is no exception.
- On the tree as it stands the test is red where something reads code (the box: *whatever does it is fixed*; the first known is `spirit/element/monitor/task/script.js`, which asks `loadFile` for an app's cgi script).

### What its test must try to break

Planted in a git repository: a script that reads another by a literal path, by its parts, from a variable, by the promise read, as a stream, or through `loadFile` is red; loading, serving, a json or markdown read, a markdown named after a script by `basename(script, '.js')`, a comment naming a read, a test that reads code, and a script that reads nothing are green; handed no script, the tree is red while one reads.
