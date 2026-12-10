# cognitiveTab

goal/G49.65, box v44: *"the Cognitive tab is a search.file:pane filtered for /test/script.json."* Its test is `./script.js`; the element is `../script.js`.

## Requirements

- `create(container)` answers `{ destroy }`; it is a file search panel (`spirit/element/search/file`) in the pane face, showing `test/script.json` files and no other file.
- A click on one opens a tab "🧠 script-folder-name" holding a table, one row per gap of the newest run: severity, confidence, the gap, the quote.
- `create(container, { open })` calls `open(path)` on a click; `gaps(container, { file })` draws that table from the file, redraws when the file changes, and answers `{ destroy }`.
- The running text of the earlier tab is gone.
- `destroy` lets the panel go and empties the container.

What is seen in the page, the list, the click and the table, is judged in testicle's element test (`spirit/app/testicle/element/test/script.js`).
