# spirit/element/search/testicle/script.js — the testicle search

goal/G47.1, the cycle "the testicle search". testicle's list of tests: the standard search (`spirit/element/search/script.js`) over
`testicle.testicle.search`, a view of the testicle branch `spirit/app/testicle/client/script.js` keeps, the current rows shown. Its
folder `spirit/element/search/testicle/` holds its `row/` and its `detail/`. testicle's face mounts it in
the first, non-closable tab of its centre pane (`spirit/app/testicle/element/test/script.js` judges that, and the detail a test row
opens).

## Its requirements (the box)

- *"The search has a script selector, unselected (all) the default."* The script selector is the file search
  (`spirit/element/search/file/script.js`) as a dropdown, production scripts only.
- *"The search has a suite selector, unselected (all) the default."* *"With the script selector blank (all scripts),
  the suite selector lists every suite, each once ... a suite chosen with the script blank shows every test of that suite,
  whichever script it ran for."* The suites of every script are listed; a suite of two scripts is listed once; chosen, its
  tests of both scripts show; unselected, every suite shows again.
- *"The search has two filters, red and green; at least one of the two is selected at all times: the only combination
  forbidden is both off."*
- *"The columns, in this order: the result first, as an icon, ❌ for a failure, ✅ for a success; severity second; the title
  third; then the script name (no path), then the suite name (no path)."*
- *"The test row also shows its severity, two decimal places, even for 0 and 1 (0.00, 1.00)."*
- *"The script column and the suite column show the file name only, no path; hovering over a script or a suite shows its
  full name as a tooltip."* *"The test title is shown in full."*
- *"The list is sortable by all its columns."*
- *"The testicle search's default equals testicle.red: all scripts, all suites, reds only, most severe first"* (Andy:
  *"the default setting for testicle search should be EQUAL the the RED verb of testicle."*; and earlier, *"the empty
  search string with no script or suite selected should already fill up with more that 20 reds when i open the app!, and
  typing in the search bar sends requests and returns NOTHING$!"*). The red and green choice, the script and the suite go
  to the server with the words, so it narrows before it cuts. One answer, no paging (Q17, Andy: *"WTF is search
  paging"*): it holds about 13 tests; more is found by saying more (words, a script, a suite, one filter).

## What its test does

The world (Andy, goal/G49.75: *"ALL MOTHERUCKING TESTS/SUITES used to test testicle, must be fucking fakes, designed to return red/green FAST"*): the provided node, the planted scripts in its tree for the script selector (the file search) and put back at the end, and testicle on it stood in by headLessChrome's `standInOn`, answering at once: `testicle.search` with a passing test of alpha at severity 1 with a long title, a failing test of beta at 1, a test of alpha in a general suite failing at 0 with the passing row it replaced, and 2 failing tests of gamma, a third planted script in a folder of its own; `suite.search` with each script's suites, and the same suites with no script. The search filters current rows, results, script and suite itself. Rows that come later go out on testicle's stream through `publisher`. No real testicle scans or classifies anything, and the node is not restarted. The search is mounted alone on the face page in a real Chrome.

- The module and its folder's two parts are there; it loads the file search.
- It lists each test once, by its current row.
- Opened, red is on and green off; it shows both of gamma's reds, reds only, the most severe first. Then green is
  pressed, and the checks below see both. Typed words, one of gamma's titles, show that test first.
- Five columns per row: ❌ or ✅; `1.00`, `1.00`, `0.00`; the long title in full, not clipped; `alpha.js`, `beta.js`; the
  suite's file name; the script's and the suite's full name as the cell's tooltip.
- Five headers, each a sort trigger; a press sorts by its column, a second press the other way.
- red and green both on once green was pressed; red off shows the successes alone, and then a press on green leaves it on; green off
  shows the failures alone, and then a press on red leaves it on.
- Two dropdown selectors, script first. With no script chosen every script's tests show and the suite selector offers every
  suite. The script selector lists production scripts only; a script chosen narrows the rows; its suites are listed in the
  suite selector, and a suite chosen narrows them; None unselects each again.
- A test testicle pushes shows in the list with no press (a failure, at 0.4: a full page cache drops green rows first, so a pass could be dropped before the list draws it, as in the list's own suite).
- destroy leaves its container empty.
- The search fix (goal/G47.1, the box: *"Every test search answers its failed tests first, then by severity"*, *"Opened
  with no words and no selector, the page shows the reds first; typed words show the tests they find"*; Q17, one answer):
  testicle is stood in again with one bounded answer, about 60 rows: 25 failing tests of alpha at 0.3, gamma's 2, 30 of beta's loud passes at 1 and alpha's quiet pass (quokka) at 0, and a
  fresh page opens the search. What testicle answers for a search, a bucket of one answer, is the engine suite's to check; here the page's side is checked, and choosing a script is seen to ask testicle again with that script. Opened, the reds one answer holds, no success, the most severe first (the default equals
  testicle.red); green pressed, the reds first, one answer, far fewer than all, and no further ask. Green off shows
  failures alone; red off shows successes alone; alpha chosen, or alpha's suite chosen with no script, green alone, shows
  the quiet pass; typed "quokka" shows it, typed "fails" shows failures; the words cleared, the reds show first again.

## What its test must try to break

A closed row's old flips listed beside its current row; a column out of order, a severity as `0` or `1`, a path in the
script or suite column, a clipped title, a header that does not sort; both filters off; a selector that lists a test file or
a non-script, a suite offered with no script chosen, a pick that does not narrow, a None that does not widen again; a list
that misses a test written after it drew; reds cut away by greens of a higher severity; a first answer of greens that hides every red; red and green filtered
on the page alone, among the rows one answer held; a page that asks for more than one answer; a script, a suite or
typed words that do not ask the server again.
