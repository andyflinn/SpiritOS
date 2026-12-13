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

It judges: the box mounted alone on a page that loaded it by itself; one box with the mode and the busy icon; no text row at all (goal/G49.70, Andy: the status bar *"stays as it is minus its two text lines"*); the icons in a block on the left, the whole block one shared bubble, the icons vertically centred in it, at twice the container's font size; the mode testicle answers (🖖); 🛌 when the stream says idle; 🚶‍➡️ while the stream says the classifier runs; the mode streamed to auto and back, 🤖 then 🖖 by itself (box v143); the number of reds in a red box at the bar's right edge, its number 2em, the box 3em wide, raised and lowered as the stream's count moves, unseen at zero; destroyed, an empty container.

The job icons (goal/G49.70): one large icon, 2em, centred, right of the mode and busy icons, for each job that runs, each once, taken from the job rows the page holds (the test feeds them with `takeJob`): Run ▶️, classify 🔎, gaps 🔎, publishdata 📝, each with a title naming the job (`data-job` holds the job's path); none with no job running; the icon of a job that ends goes and the others stay.

The counts on the right: the unclassified count (`data-unclassified`, owed.classifications) and the need running count (`data-needrun`, owed.suites), each titled with its words, following the stream by themselves, and right to left the bar ends with red, blue, need running, unclassified, all right of the job icons.

The alarm: an alarm in the stream puts a red outline on the busy icon and its words in that icon's title (the second text row that told it is gone); an empty alarm takes both away.

The cognitive count (goal/G49.65, box v54: *"the red-count in testicle subtracts cognitive reds and puts them in a \"blue\"
box, just to the right of the big red box."*) comes on the stream as `blues`: shown in a blue box just left of the red one, which
keeps the bar's right edge (Andy after v54: *"the red and the blue box must switch places."*), sized as the red one, unseen at zero, each box with its own number.

Big counts never widen the bar (Andy: *"on ubuntu the red box floats of the right windows edge...."*): in a 520 px
space that lets its content size it, the bar stays 520 px wide with both boxes inside.

Left to testicle's own tests (they judged testicle, not the box): that classifying planted scripts streams a running classifier;
that the stream's leaders, reds and owed match testicle's database; that the stream never brings a doing text; that a page loaded
anew is handed owed from the job's data (testicle's client).

## The classify count (goal/G49.60, then goal/G49.70)

Andy: *"without knowing the classification status, i'll never know if it makes sense to run publishdata"*, *"it's like being blind"*. The monitor row carries `owed.classifications`; under goal/G49.70 the bar shows it as the unclassified count on its right, no longer as words in a second row.

- Mutations it must catch: a job icon kept after its job ended; the unclassified count showing the suites owed; a job icon with another job's title.
- Two older tests are red here and not part of this: the icons centred in the bubble, and the mode 🖖.
