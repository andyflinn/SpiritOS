# spirit/element/statusBox/script.js

The monitor row of testicle's face with its status box, an element of its own (goal/G47.1, box v134-135: *"every part of
testicle's face is an element of its own"*, *"element/statusBox.js (the monitor row with its status box)"*). It was
`monitorRow` in `../element.js`. Its test: `./script.js`.

    spirit.required.spirit.element.statusBox.create(container) -> { destroy() }

## What it does

- **It loads its own parts** (rule/26; Andy: *"the fucking status box must require the fucking api and make sure the fucking
  data.js is installed"*): the icon element, `spirit/client/script.js`, testicle's `api.js` and testicle's cache manager (`data.js`,
  which the page's one stream feeds). Mounted alone, it gets its data by itself.
- **Its box:** one `.testicle-status` into its container, its overflow hidden: an inline block of the status icons on the left
  (`.testicle-icons`), then an inline block of two rows on top of each other (`.testicle-rows`, two `.testicle-row`), each
  one line, ellipsed (goal/G47.4, the box, ### status bar: *"the status icons in an inline block on the left edge; after it,
  a second inline block of two rows on top of each other, so the icons get the extra height."*).
- **The mode first** (box v80, 2: *"🤖 auto / 🖖 interactive, ahead of the 🛌/🚶‍➡️ icon, from the stream"*): from testicle's
  preferences, asked once, then followed in the branch the stream keeps.
- **The busy icon:** 🛌 idle, 🚶‍➡️ working, drawn through the icon element, from the stream's monitor; its title says idle or
  working.
- **Row 1:** *"<suites owed>: <suite file name>"*: suites owed as testicle streams it (suites marked needs running, in the
  current run or not, a suite counted once), and the running suite. **Row 2:** *"<tests reported>: <script file name>"*,
  counting up as the running suite reports. During classification row 1 names the classifier's file and row 2 reads
  *"<n> of <total>"* and the script, n counting up. The numbers are related info, *"watching water boil"*.
- **Full names** (goal/G49.41; Andy: *"the status box show the fucking full names, the columns have limited horizontal space, THAT
  was decided a LONG time ago."*): every file the rows name is its whole path, as given; only testicle's columns shorten to the last name. Judged against the path itself,
  never against testicleWords' shortening, so a change to that shows.
- **In a bubble** (Andy: *"the whole status block in a bubble, the icons vertically centered in that bubble."*): the box is
  the shared `.shell-bubble`, the icons centred in its height.
- **Sized** (Andy: *"the icons must be of size 2em. the two numbers, starting the two rows must be fixed width, 6em, right
  aligned, and invisible when zero."*, then *"a width of 4em for the two numbers is likely enough."*): the icons at 2em;
  each row's number in a box of its own (`.testicle-num`), 4em
  wide, right aligned, hidden at zero with its room kept, its words after it (`.testicle-words`).
- **No test titles and no results** of suites or tests in the bar; **both rows empty** when no run is active.
- **The stream:** suites owed and classifications owed, sent when either changes and once to a page as it connects; while
  classifying, the running message names the classifier, its total and its count; no doing text.
- **destroy()** stops its watches and leaves its container empty.

## What its test judges

On a fake stream the test publishes itself (goal/G49.40; Andy: *"a status box test? why does not a fake component stream a fake
event-stream to the browser via spirit.publish????"*, then *"a test-owner publisher streams every scenario to browser elements you
want tested"*). A scratch lab node with testicle's server stood in (`spirit/testicle/headLessChrome/script.js`, `standIn`: it answers
the mode interactive and does nothing else), and every event of testicle's stream published by the test, in testicle's own shape
(`app.testicle`: busy, running, owed, reds, leaders, preferences, a table row), through `spirit.publish` (`publisher`, `play`:
each step waited for until the box shows it). What testicle streams and when is judged in testicle's own tests.

It judges: the box mounted alone on a page that loaded it by itself; one box with the mode and the busy icon; the icons in a block
on the left and two rows stacked right of it; the whole block one shared bubble, the icons vertically centred in it, at twice the
container's font size; the mode testicle answers (🖖); 🛌 and both rows empty when the stream says idle with no leaders; 🚶‍➡️ while
the stream says the classifier runs, row 1 naming the classifier and row 2 counting *"<n> of <total>"* up; two suite runs streamed
with their test rows, title and verdict included: row 1 the suite, row 2 the tests reported (1) and the script, never the title or
a result; every row drawn beginning with its number in an element of its own, 4em wide, right aligned, a zero never seen and any
other number seen; when idle, row 1 the test red for the most scripts and row 2 the script with the most reds, each with its count,
as the stream's leaders name them; overflow hidden, each row one line, ellipsed; the mode streamed to auto and back, 🤖 then 🖖 by
itself (box v143); row 1's number the suites owed the stream brings, following it down; the number of reds in a red box at the
bar's right edge, its number 2em, the box 3em wide, raised and lowered as the stream's count moves, unseen at zero; destroyed, an
empty container.

The cognitive count (goal/G49.65, box v54: *"the red-count in testicle subtracts cognitive reds and puts them in a \"blue\"
box, just to the right of the big red box."*) comes on the stream as `blues`: shown in a blue box just left of the red one, which
keeps the bar's right edge (Andy after v54: *"the red and the blue box must switch places."*), sized as the red one, unseen at zero, each box with its own number.

A long running path never widens the bar (Andy: *"on ubuntu the red box floats of the right windows edge...."*): in a 520 px
space that lets its content size it, the bar stays 520 px wide with both boxes inside.

Left to testicle's own tests (they judged testicle, not the box): that classifying planted scripts streams a running classifier;
that the stream's leaders, reds and owed match testicle's database; that the stream never brings a doing text; that a page loaded
anew is handed owed from the job's data (testicle's client).

## The classify line (goal/G49.60)

Andy: *"without knowing the classification status, i'll never know if it makes sense to run publishdata"*, *"it's like being blind"*. The monitor row already carries `owed.classifications`, the scripts still flagged for classify; the box did not show it when idle.

- Idle, with scripts waiting to be classified: row 2 says how many, the number first and the word classified, and follows the stream as the count goes down.
- Idle, with none waiting and no leaders to show: row 2 says classify is finished, with no number. The leaders row of the reds stays as it is when the stream names leaders.
- While a classify runs: row 2 still reads "n of total" and the script.
- Mutations it must catch: a number that does not follow the stream; a number on the finished line.
- Two older tests are red here and not part of this: the icons centred in the bubble, and the mode 🖖.
