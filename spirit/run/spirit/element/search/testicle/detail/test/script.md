# spirit/element/search/testicle/detail/script.js — its own test

One test's detail (goal/G47.1, the search cycle): its history of flips, what testicle's face shows in a closable tab when a
test row is clicked. Owed since the rule *"every production script has its own test"* (goal/G47.1, box v72). Its world (Andy, goal/G49.75: *"ALL MOTHERUCKING TESTS/SUITES used to test testicle, must be fucking fakes, designed to return red/green FAST"*): the provided node, testicle on it stood in by headLessChrome's `standInOn`, answering `testicle.search` at once with the test's three flips, passing, failing and passing, the newest current, and a row of another test of the same suite. A new flip goes out on testicle's stream through `publisher`, the replaced row with it, no longer current, as testicle sends both. The stand-in answers neither `run` nor `testicle.rename`, so a press of run reaches no classifier, and a rename is refused, as the refusal check needs. No real testicle scans or classifies anything, no file is planted, and the node is not restarted. The detail is mounted alone on the face page in a real Chrome.

- `create(container, { script, suite, test })` loads alone through `spirit.requireScript` and answers `{ destroy }`.
- The title line is the test's title in full, in row 1: a row form with the 🏃 as its icon and its run button on the right,
  as the app's task row (goal/G47.4, Andy: *"row 1: Title Bubble: presented as Row Form with a run button on the right
  side, like the ones in app for one-shot jobs"*).
- Its columns: Flipped, then Result, Severity; no Title, Script or Suite (Andy: *"the list does NOT need to have a
  description/title column, that repeats the above information EVERY single time...."*, then *"and eliminate those
  columns, too."*).
- Each column heading is aligned as the cells of its column (Andy: *"Column headings should always have the same
  horizontal alignment as their column content."*).
- Every row of the test, current or not, the newest flip first (the box: *"given a valid test title ... it answers every
  row matching that script, suite and title, current or not, newest first"*); no row of another test.
- The current row, the newest flip, in bold, the older rows not; a new flip takes the bold from the row it replaces
  (Andy: *"current row in bold sound like the most simple approach. let's try it."*).
- Each row drawn by the test row (❌/✅, two decimals, no title or file names) with the date it flipped.
- A flip set on the node shows at the top with no press; a test with no row says *No row of this test.*
- Row 1's run button asks `testicle.run` for its script and suite. Row 2, right under it, a row form holds the title in an
  input bounded by the description rule, 128 bytes (Andy: *"row 2: rowForm for title change"*): ✏️, the word *Title*, the
  input, then its *Change* button (*"a row form for a field change should have: ✏️ (pinned to left edge) "text" [INPUT]
  [change button]"*); rows 3 and 4 the full
  script path and the full suite path (*"row 3: script file name - fow 4: suite file name then the list"*). Its rename asks `testicle.title` with the script, the suite, the old title
  and the typed one; a refusal is said below the forms and the title line stays.
- The current row (its own current flag) is drawn in bold, the older rows in normal weight (Andy: *"current row in bold
  sound like the most simple approach. let's try it."*).
- `destroy` empties its container, and nothing is drawn there after: a flip set on the node is drawn by a second detail
  mounted for the same test, and the destroyed one's container stays empty.

## What its test must try to break

The oldest flip first; a shortened title; the current row alone; a history that does not follow the stream; a destroyed
detail that still draws; a title input that takes more than 128 bytes; a rename that asks without the old title; a refusal
nobody sees.

## Grant time (goal/G49.75, the box section "Signed time grants"; Andy, 2026-12-24: "THE BUTTON MAY EXIST FOR ALL TEST ROWS THAT FAIL BECAUSE OF TIMING/PERFORMANCE")

When the test's current row is red at severity 0.7 or more, a check cut or late, a ⏱️ grant row appears at the end of the detail, after the history table. Before any press it says how much it grants (Andy, 2026-12-25: *"If I'm going to grant time, i want to know how much time i grant."*): the row's measured ms, and a button Grant N ms, N the measured ms times 1.5 rounded up, as the permit makes it. Its press asks spirit.app.testicle.permit for the suite and title, and the detail says the granted ms, the measured ms times 1.5, or the refusal (owner-only off the repo owner's node). A row cut for time (slow true) has measured only where it was cut, so it offers no button: it says it was cut at that ms and that its real time is not measured yet; a row with no ms says no time is measured yet. For any other row no such row is made.
