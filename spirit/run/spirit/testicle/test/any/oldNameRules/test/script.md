# The old name rules module

Its test is `./script.js`; the module is `../script.js`. A new standard is a new rule module folder, not a longer file.

Each module has its own test, planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Given no file, on a planted git repository with no `<verb>.warning.txt`, *"no <verb>.warning.txt is left"* is green; with `add.warning.txt` tracked, red.

## The six folders in lower case

Six folders, those of the cleanup list, stand in lower case; their names in code (requires and strings) are in lower case too, and callers and tests follow. The module and its test build their mixed-case names from parts, so neither names one whole.

- *no tracked file names one of the six folders in mixed case, by path or by content*: every tracked file of the repository (vendored folders apart) is a row; red when its path or its content holds a mixed-case spelling of one of the six. The match is case-sensitive, so the lower-case name never counts.
- *the six folders stand in lower case, each a folder of the repository*: red while any of the six lower-case names is not a folder of a tracked path.
- Its test plants four git repositories: one with the six folders in lower case and no mixed-case name (both rules green); one with a mixed-case folder (names rule red); one with a mixed-case name inside a file (names rule red); one missing a lower-case folder (stand-in rule red).

## A forbidden word stays out

Nothing of ours mentions the forbidden word, ever. The processes a suite's child starts are called the process tree and grandchild processes. The rule and its test build the word from parts.

- *no tracked file says the word, in any case, by path or by content*: every tracked file of the repository, outside the codeMirror folder and the rule's own three files, is a row; red when its path holds the word, or its content once CSS's font property (`font-`, `voice-` and the camel-cased form) and node's own address option for IPv4 and IPv6 are taken out. Those two are not ours to rename.
- Its test plants git repositories: one whose only mentions are those two (green); the word in a path, in a comment, in capitals (each red).

## The backup branch and the commit type are gone

No tracked file of SpiritOS mentions backup, in any case: code, documentation and references alike. The vendored codeMirror folder is a third-party library and is not touched; the rule skips it by its path, and skips its own three files (this module's `script.js`, `test/script.js` and `test/script.md`), which say what it checks and hold the name whole. Nothing in production uses the type commit or its select commitSelect, so both are deleted.

- *no tracked file mentions backup, in any case, by path or by content*: every tracked file of the repository, outside the codeMirror folder and the rule's own three files, is a row; red when its path or its content holds the letters backup in any case, a comment, a test title and a markdown file included.
- *the types commit and commitSelect are gone*: red when a tracked path holds `type/string/commit` (the folder of commit and of commitSelect) or a tracked file names that path or its dotted form `type.string.commit`.
- Its test plants git repositories: none mentioning backup (green); a folder named backup, the word in a comment, BackUp in mixed case (each red); the word in the codeMirror folder and in the rule's own files (green); no commit type (green); a commit folder, a require of commitSelect's path, the dotted name (each red).
- The rule's own files are four: its `script.js`, its `test/script.js` and `test/script.md`, and its record, `test/script.json`, whose notes speak of the words this rule forbids; every other mention in a record, a stale title or a note, is red.
- A file that quotes test titles, a script record or one of the four published files moduleRules' `quotesTitles` names, is judged with every title of the rule modules and their tests taken out by `titlesOut`: a title naming a forbidden word is how a rule says itself; any other mention there, a stale title of a renamed test or a path in a record's facts, stays red.
