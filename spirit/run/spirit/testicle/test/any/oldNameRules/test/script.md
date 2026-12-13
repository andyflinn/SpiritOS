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
