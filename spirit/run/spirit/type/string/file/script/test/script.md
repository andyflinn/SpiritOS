# spirit/type/string/file/script/test/script.js

The tests of spirit/type/string/file/script/script.js. Its face comes from goal/G49.58.

- The script exists and loads.
- isValid answers true for a production script, and for a test script, a general rule module and a runner: all are scripts.
- isValid throws for a json file, a path leaving the run folder, an absolute path, empty, a backslash path, a number and an object.
- The old place, a script folder directly under spirit/type/string, is gone.
- The doc job's `complain` takes its `script` by this type.
- Its face is the script selector that exists, spirit/element/search/script/script.js.
- It has a default value and a description, and the default is one it takes.
