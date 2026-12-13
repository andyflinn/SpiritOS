# The old name rules module

goal/G49.27. Its test is `./script.js`; the module is `../script.js`, its checks moved from the one general rules module (generalRules, deleted once split by topic: *"the 191 checks of today's general file are split by topic into such modules; a new standard is a new folder, not a longer file"*).

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Given no file, on a planted git repository with no `<verb>.warning.txt`, *"no <verb>.warning.txt is left"* is green; with `add.warning.txt` tracked, red.

## The six folders in lower case (goal/G49.69, box v41)

The box: "six folders go to lower case in place ... The names in code (requires and strings) are replaced by their lower case, each hit read; callers and tests follow." The six are the folders of the box's cleanup list; the module and its test build their mixed-case names from parts, so neither names one whole.

- *no tracked file names one of the six folders in mixed case, by path or by content*: every tracked file of the repository (vendored folders apart) is a row; red when its path or its content holds a mixed-case spelling of one of the six. The match is case-sensitive, so the lower-case name never counts.
- *the six folders stand in lower case, each a folder of the repository*: red while any of the six lower-case names is not a folder of a tracked path.
- Its test plants four git repositories: one with the six folders in lower case and no mixed-case name (both rules green); one with a mixed-case folder (names rule red); one with a mixed-case name inside a file (names rule red); one missing a lower-case folder (stand-in rule red).

## The backup branch and the commit type are gone (goal/G49.69, box v77)

Andy: *"WHEN I SAY KILL IT INCLUDES CODE, DOCUMENTATION, REFERENCES, EVERYTHING"*; *"EVERY MOTHERFUCKING SINGLE MENTION OF MOTHERFUCKING BACKUP WILL FUCKING GO"*. The box: *"no tracked file of SpiritOS mentions backup, in any case"*; the vendored codeMirror folder is a third-party library and is not touched; the rule skips it by its path, and skips its own three files (this module's `script.js`, `test/script.js` and `test/script.md`), which say what it checks and hold the name whole. Also: *"nothing in production uses the type commit or its select commitSelect, so both are deleted."*

- *no tracked file mentions backup, in any case, by path or by content*: every tracked file of the repository, outside the codeMirror folder and the rule's own three files, is a row; red when its path or its content holds the letters backup in any case, a comment, a test title and a markdown file included.
- *the types commit and commitSelect are gone*: red when a tracked path holds `type/string/commit` (the folder of commit and of commitSelect) or a tracked file names that path or its dotted form `type.string.commit`.
- Its test plants git repositories: none mentioning backup (green); a folder named backup, the word in a comment, BackUp in mixed case (each red); the word in the codeMirror folder and in the rule's own files (green); no commit type (green); a commit folder, a require of commitSelect's path, the dotted name (each red).
