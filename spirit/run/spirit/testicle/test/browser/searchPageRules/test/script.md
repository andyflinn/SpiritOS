# spirit/testicle/test/browser/searchPageRules — the search page rules

goal/G49.60, issue 14. Its test is `./script.js`; the module is `../script.js`, a general rule run in the browser.

## Requirements

- It hands out `appliesTo`, its resource `browser`, `own` false, `forbids` and `checks`.
- It applies to the first search (`spirit/element/search/script.js`) and to each search below it, and to nothing else.
- The first search holds the two world tests and the nine checks, eleven titles in all, each once. A search below the first holds the same eleven titles as the selector, and no other.
- A part of a search, a script under it that is not its selector, holds one title: its search keeps the search rules.
- A script that is no search of the tree holds no title.

### What its test must try to break

In planted git trees: with no scratch node, or one that has no base, every test is red, since nothing judged is never green; a part of a search with no scratch node is red.
