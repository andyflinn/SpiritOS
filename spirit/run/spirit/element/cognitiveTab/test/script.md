# cognitiveTab

goal/G49.65, box v44: *"the Cognitive tab is a search.file:pane filtered for /test/script.json."* Its test is `./script.js`; the element is `../script.js`.

## Requirements

- `create(container)` answers `{ destroy }`; it is a file search panel (`spirit/element/search/file`) in the pane face, showing `test/script.json` files and no other file.
- A click on one opens a tab "🧠 script-folder-name" holding a table, one row per gap of the newest run.
- `create(container, { open })` calls `open(path)` on a click; `gaps(container, { file })` draws that table from the file, redraws when the file changes, and answers `{ destroy }`.
- Box v54: each file row holds a narrow column "> 75%" (its cell of class `cognitive-sure`): how many gaps of the latest run have a confidence above 0.75; 0 when none is that sure, blank with no run. The row follows its file.
- Box v54: the table has three columns: severity, confidence (both narrow, at most two decimals, sortable by a press of their header, the next press the other way), and the third filling the width, "quote: <text>" above "gap: <text>". It follows its file.
- The tab's label is "🔵Cognitive".
- The running text of the earlier tab is gone.
- `destroy` lets the panel go and empties the container.

What is seen in the page, the list, the click and the table, is judged in testicle's element test (`spirit/app/testicle/element/test/script.js`).

goal/G49.65 (Andy: the meta information of the last run, above the table): the gap tab shows the newest run's head as lines of text, class cognitive-run: model, provider and mode, when it ran, how long it took, the tokens in and out, and the job.

## It reads the cognitive object (goal/G49.60, box v46)

The gaps tab reads the root `cognitive` of the script's `test/script.json`, one object of `job`, `hash`, `head` and `gaps` (Andy: *"ONE FUCKING object cognitive, that contains one gaps array"*), not the old runs of `gaps.documentationJudged`:

- it draws each gap's sentence and quote and the model that answered (the object's `head`);
- an object whose `gaps` is empty says "nothing wrong";
- a file with no `cognitive` object, an old `gaps` root included, or one holding only an `attempt`, says "not judged", and the old runs are not read.
