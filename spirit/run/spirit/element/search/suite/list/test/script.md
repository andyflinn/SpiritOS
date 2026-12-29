# spirit/element/search/suite/list/script.js — its own test

The suite list (goal/G47.1, the UI cycle): the suites of one production file, a view of testicle's suite rows, what
testicle's file detail draws through the suite selector. Owed since the rule *"every production script has its own
test"* (goal/G47.1, box v72). Its world: the provided node, testicle on it stood in by headLessChrome's `standInOn`, answering `suite.search` at once with fixed suite rows: alpha's and beta's, each their own test and the general suite, and the same suites with no script, as testicle answers them for no file; the list keeps those of its script. Rows that change go out on testicle's stream through `publisher`: gamma's row added, then green, then still red. No real testicle scans or classifies anything, no file is planted, and the node is not restarted. The list is mounted alone on the face page in a real Chrome.
