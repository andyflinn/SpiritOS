# spirit/element/search/script/list/script.js

`spirit/run/spirit/element/search/script/list/script.js` is the list of scripts, a search over testicle's script table (goal/G49.58, the box "Script search cleanup": *"the script search is over the testicle's script table"*; Andy, 2026-12-09). Its test is `./script.js`.

- It makes the standard search over the table's own handle: its data is the `script` table of testicle's cache, its verb `testicle.script.search`; face, placeholder, all and pick go through as they came.
- What the search asks is `script.search` with the words as typed, answered as `{status, body: {items, more}}`, the rows kept in the `script` table.
- With no words the first payload is asked once, when the list opens; nothing more until the user types.
- A row is drawn by `../row/script.js`; the name a dropdown shows for a pick is the script's path.
- A pick goes to the caller's `pick` with the row and its key; `destroy` empties the container.
- It hands out `create` and nothing else.
