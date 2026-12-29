# word.js

`spirit/run/spirit/word/script.js` tracks the namespace claims. Its test is `./word.js`.

## Requirements

- A word is a string of `a` to `z`. word.js hard-codes a set of words, a set that may change. The test reads that set from word.js itself and keeps no copy of it, as it hard-codes no app: every word added to or taken out of word.js is judged at once. The set read is red when it is empty or lacks `spirit`.
- `check('path.in.words', 'word')` answers the word, else null; a capital is no word, so a word with a capital answers null. It looks at the `word.json` of each level on its path below the root, and at the hard-coded words. It reads no `run://spirit/word/script.json`. It sees nothing lower down and nothing in another branch.
- A word an object inherits, like `constructor`, is not reserved. A missing `word.json` counts as empty. A `word.json` is an object of word to `true`.
- A changed `word.json` is seen by the next `check`.
- On a page `spirit.required.spirit.word.script.check` answers through a promise, since a page asks its node for each `word.json`, kept until the node's file stream says it changed; `spirit.required.spirit.word.script.changed(fn)` tells a listener when one does. `spirit/element/search/file/row/script.js` paints from these; its test judges them.
- **No ask for a `word.json` that is not there**: opening Files must not send a flood of `fs.load` requests for
  `word.json` files that answer 404. On a page `word.js` asks only for a `word.json` the node's file list (`spirit.required.spirit.data.fs`) holds, and
  each of those once until the stream says it changed. The test plants a `word.json` in the app folder of a scratch node and makes
  80 checks along 8 paths: the planted word is found, no other `word.json` is asked for, and that one at most once.
- `add('path.in.words', 'word')` answers a boolean. `add('spirit.app', 'activate')` adds `activate` to `run://spirit/app/word.json`. The word goes in with the value `true`, the words already in the file stay, and a level with no `word.json` yet gets one.
- `add` answers `false` and writes nothing on what is no word, on what `check` finds (no word can be added that already exists toward the root of the tree; a word that already exists answers `false`), and on a word a level below holds. A word in another branch does not stop it. It also answers `false` on a path with no level `check` reads, such as `spirit`, on a path that is not in words, and on a `word.json` that is not an object of JSON, which it will not overwrite. No test holds these three yet.
- `add` makes no folder. A level with no folder answers `false`. A path holds words, a to z, so a capital in it answers `false` too.
- **A word is the one of the type**: a word is 1 to 32 characters, each from `a` to `z`, the same in `spirit.type.string.word` and here, and `word.js` checks a word through that type, calling its `isValid` at the time of each ask. A word of 33 letters is no word: `check` answers null for it, `add` answers false and writes nothing; one of 32 letters is a word. When the type refuses every word, `check` answers null, even for a hard-coded word. A capital is no word: `check` answers null and `add` answers false for a word with a capital.
- `add` is in node only; it does not work from a page.

## The tree

The test for word goes red if the word system and the tree contradict. Held against this checkout, leaving out `test` folders and `state`:

- The same word defined twice along a path is red.
- A folder or file below the root named after a word reserved above it is red: a word `abc` reserves any `abc.js`, `abc/` or `abc.anything`. A file that borrows from the word is no second definition: the word is defined once, at the largest scope. Only `data` can show it today: its `data.js` calls `makeStore`. A `data.js` that does not stays red.
- A hard-coded word needs no folder at `spirit/` and no object on the spirit object.
- `spirit` is exempt from the discrepancy rules in tests.

## Red by design

A reserved word needs no home of its own: the word system is about which `<word>.js` and `<word>/` are reserved, specifically in app and branch folders. No check asks spirit/<word> or spirit.<word>. What stays red: the rule that nothing below takes a word reserved above it, wherever a hard-coded word (api, element, row, detail and more) names a file or folder lower in the tree, which is the use described for them; it waits on the project owner's decision.
