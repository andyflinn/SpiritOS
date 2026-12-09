# spirit/element/search/script/row/script.js

`spirit/run/spirit/element/search/script/row/script.js` is one script of testicle's script table as a row (goal/G49.58, the box "Script search cleanup"). Its test is `./script.js`.

- It is made on the shared row element (`spirit/element/row/script.js`), of kind `script`, keyed by the script's path, holding the row it was handed.
- Its fields are the path and the class: `browser`, `node`, or empty for a script that runs on both.
- It draws a script by its name only: no content of the script and no hash is a field.
- It hands out `create` and `classOf` and nothing else.
