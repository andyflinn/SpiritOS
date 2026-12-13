# spirit/app/testicle/element/script.js, testicle's first-cut face

testicle is the test app (goal/G45): a robot that keeps the product tree's test status. This item, goal/G45.1, builds only
its first-cut face; its server, its watch and its database come later, and no table is made or filled here. Its test is
`./script.js`: a real node on a lab node reset to the files under test (goal/G47.3), with planted files of every kind the face must tell
apart, and the face mounted in a real Chrome on `/face.html`.

The box: *"a first-cut face of testicle: a workBench with one 📁 icon, its file viewer showing production *.js files
only"*, *"testicle's face calls no verbs in this round: it shows a file pane in the leftmost workBench pane, and nothing
else"*, *"A face-only app is its manifest and its element.js, as contact and starter are"*, *"The file viewer is the
existing file list with a filter for production *.js files: no new list."*

`spirit.required.spirit.app.testicle.element.create(container, options)` -> `{ destroy() }`.

## Requirements

**A face, and a server beside it** (goal/G47.1, the server cycle; the server's own checks are `../../test/testicle.md`).
- the testicle app's manifest is there and is JSON: an icon and a label; intrinsic (the goal box: *"an intrinsic
  app with a server and a face"*); a face, `shell.mount` true; a server, `node.mount` true.
- Its `mount` names `element.js`. What its folder and its `element/` folder hold is not listed here by hand: the app rules
  (`spirit/testicle/test/app/any/folderRules/script.js`) judge every app's folder alike (goal/G47.1, Andy: *"CLEAN THAT SHIT UP"*).
- `spirit/app/test/` stays the app branch's test folder: no `test.json` there.

**No verbs, no list of its own.**
- `element.js` draws with the workBench element (`spirit/element/workBench/script.js`) and the existing file list
  (`spirit/element/search/file/script.js`), and makes no list of its own.
- It asks the node only through spirit, never by itself: no `peerPost`, no `fetch` (goal/G47.1: a click asks
  `testicle.script.get`).

**Its scratch testicle in debug mode** (goal/G49.40; Andy: *"10 minutes for any one run is plenty"*; this test hung on his
Windows node). The scratch testicle is set to debug mode before its node starts, as testicle's engine test sets its own: it
sees `spirit/app/testicle/` alone, its three general tests micro-suites in the scratch tree, one quick test a script (the face
is judged here, never the general rules). Every planted file stands under `spirit/app/testicle/temp/zzTesticle/`. A file's
suites are the ones in that scope, and the classifier's row.

**On the page.**
- Before any run is pressed, the world waits for testicle to go idle: its first start brings its tables up to date with
  its scope and classifies it before any run (goal/G47.1, box v95, 5; box v94, 1).
- It loads through `spirit.requireScript` and stands at `spirit.required.spirit.app.testicle.element`; `create(container)`
  answers `{ destroy }`.
- A workBench whose left strip holds two icons, 📁 then ⚙ (goal/G47.1, box v79, 2: *"the second icon below the existing one"*), and whose right strip holds none.
- ⚙ opens the panel *"⚙ Configuration"* in the left pane: one switch, the toggle form the app list uses (rowFormToggle), on interactive, off auto, drawn from the preference interactive (asked of testicle.preferences once, then followed in testicle's branch, which the stream keeps); no Save: a press sends the other mode at once, and the switch moves only when the stream brings it back (goal/G47.1, box v80, 2). A refusal is said below the form.
- Ahead of the 🛌/🚶‍➡️ icon the monitor row shows the mode, 🤖 auto or 🖖 interactive, from the same branch (box v80, 2).
- While the server classifies or tests, the monitor row's two rows say what it is doing (goal/G47.4, the box, ### status bar, which replaced the last-change line and the doing text): classifying, row 1 the classifier's file and row 2 *"<n> of <total>: <script>"*, n counting up; running a suite, row 1 *"<suites owed>: <suite>"* and row 2 *"<tests reported>: <script>"*. These, and the long name below, are fed by a fake publisher (goal/G49.41; Andy: *"a test-owner publisher streams every scenario to browser elements you want tested"*): testicle's own stream shape published on the scratch node's testicle job (spirit/testicle/headLessChrome/script.js publisher), no testicle classifying or running anything for them; testicle's classifying and running themselves are its engine test's.
- Its leftmost pane shows the file list; the centre holds the testicle search's tab alone (below).
- The list shows production `*.js` files only: a `.js` outside any `test/` folder shows; a `.md`, a `.json`, and a test in
  a `test/` folder never show.
- `destroy()` leaves its container empty.
- **Flat** (goal/G47.1, the box: *"testicle turns flat on."*): it draws the file list with `flat: true`. No folder row
  shows, with the field empty or words typed; with the field empty files deep in the tree show, no folder opened, each
  row with its path.

**The file detail** (goal/G47.1, the UI cycle). The box: *"When a user clicks on a production file in the left pane of
the production file list"*, *"A new tab is opened and activated in the center pane's tabContainer: the file detail"*, *"The
tab header shows the production file name without path"*, *"The detail shows as title row the full file name, and below
it a standard testicle.suite.search"*, *"All tabs are closable"*, *"The tab opens first, with its title line; then
file.get runs, and below the title line it shows either the error file.get gives ... or the suite search for that file"*,
*"The UI must listen to changes on all tables it interacts with, and the server, of course, publishes changes"*, *"the
suite search is spirit/element/search/suite/script.js and its folder"*.
- A click opens one tab, active, closable, its header the file name without path; the detail's title row the full name,
  below it every suite that concerns the file, each once, the classifier's row among them. The click's `script.get` made the script's rows.
- A second click on the same file opens no second tab; a click on another file opens a second, which alone is active and
  shows its own detail.
- A suite written for the file shows in its open detail with no click.
- Every element follows the stream (goal/G47.1): *"Every element of testicle's face updates itself in response to the
  server stream: what the server streams, a row or busy, shows in every element drawing it, never asked again and never
  waiting for a reload."* eta's own test removed from disc while its tab is open: its suite row, streamed deleted, leaves
  the detail or is drawn deleted, with no click; written again, it is back.
- The monitor row (goal/G47.1): *"testicle's face has a monitor row above the workbench. It shows first the busy status in
  icon form, 🛌 idle (sleeping), 🚶‍➡️ working, as the server streams it ... then the last change: a row added, deleted or
  updated in any of its three tables"*, *"The row has a constant height, and the message is ellipsed, never wrapped"*,
  *"the page never asks testicle.busy"*. The row sits above the left pane, its text starting with the icon; neither the
  face nor data.js asks testicle.busy; while iota's suite, started by its 🏃‍♂️, runs, the icon shows 🚶‍➡️, then 🛌 once
  the server listens again; a script with a long name, published as classified, leaves the row's height as it was while the
  bar names it, that row on one line, overflow hidden, ellipsed (goal/G47.4: the last-change line went).
- The missing own test (goal/G47.1): *"A script tab shows, right under its title line, the name of the script's own test in
  red when that test is missing on disc: the folder test/ beside the script, the same file name ... When the own test is
  there, nothing shows in that place. It follows the disc: once the test file is written, the red name goes by itself."*
  alsoShown.js, with no own test, shows `spirit/app/testicle/temp/zzTesticle/inner/test/alsoShown.js` in red first under its title; shown.js,
  with its own, shows nothing red there; eta.js shows its test's name in red until the test is written, then not.
- A file removed as it is clicked: its tab opens, active, and below the title line the error *"no such file"*, no search.
- A tab's close button takes it away.
- On a flip of a test (goal/G47.1, the cycle "the test table streamed, and the page showing the current tests"), the
  replaced row, current false, reaches the page beside the new current row: the server publishes both.
- The page keeps every test row by its full key, `script|suite|test|flipped`, so a flipped test keeps both its rows.
- The testicle search (goal/G47.1, the cycle "the testicle search"): at the start the centre holds one tab, the testicle
  search (`spirit/element/search/testicle/script.js`, judged in its own test), not closable; it stays first, before the script
  tabs, which stay closable. A click on a test row there opens a new tab, active and closable: the test's history of
  flips, every row of it, the newest first.
- Running a suite (goal/G47.1, the cycle "run a suite from the script tab"): every suite row of a script tab has a 🏃‍♂️ in
  its first column, the busy button (`spirit/element/busyButton/script.js`). A press on iota's own suite is answered at once: the
  button is no longer busy while the suite, which waits three seconds before its tests, still runs. The suite's tests then
  show in the permanent testicle search tab by themselves, once its green filter is on: they pass, and the search opens on
  the reds alone (*"The testicle search's default equals testicle.red"*).

## What its test must try to break

- A manifest with no server; a file in its folder beyond those named.
- A second icon on the strip, or a right strip.
- A list of its own beside the file list, or a verb the face asks itself.
- A file shown that is no production script: another type, or a test.
- Anything left in its container after destroy.
- A folder row; the tree's look, a deep file hidden or its path hidden, while the field is empty.
- A click that opens no tab, two tabs for one file, a header with the path, a detail missing a suite or listing one twice, a
  detail that does not follow a new suite, an error that waits for the tab or shows a search beside it, a tab that
  cannot be closed.
- A flip whose replaced row never reaches the page, or a test row kept under a key without its flipped, the old row
  overwritten by the new.

Vendored libraries' scripts are no production scripts either; the fs branch's mirror never holds them
(`spirit/fs/fileSystem/script.js`, `VENDORED_FOLDERS`), so the list cannot show them and the test does not ask.

## Box v79/v80, 2 and 4: the ⚙ Configuration panel, and the mode in the monitor row

- The left strip holds two icons, 📁 then ⚙ below it.
- ⚙ pressed opens a panel in the left pane titled "⚙ Configuration". Its switches are the app's toggle form
  (`rowFormToggle`): two toggles, interactive and scriptJson (goal/G49.60), no Save button, no select; its words say what it switches; on, 🟢, at the start
  (interactive, the default).
- One press of the toggle sends it at once: the node's preference `interactive` turns false with nothing else pressed;
  the stream sets the switch (🔴) and the monitor row's mode icon (🤖).
- A set by the verb elsewhere (`interactive` true) is followed: the toggle 🟢, the monitor 🖖.
- The monitor row's first icon is the mode, 🖖 interactive or 🤖 auto, ahead of the busy icon 🛌 or 🚶‍➡️.
- Its test must try to break: a Save to press or a select; a press that sends nothing until another; a switch drawn from
  the click instead of the stream; a mode icon missing, behind the busy icon, or not following a set made elsewhere.

## Testicle's elements move to spirit.element (goal/G49.36, box v11)

*"testicle's elements and searches move to spirit.element (scriptDetail, settingsPanel, statusBox, the suite and the test
searches with their lists, rows and detail)"*; *"the shared status words, words.js, go with the elements that show them, into
spirit.element"*. Testicle turns intrinsic, and an intrinsic app holds no element but its face.

- Under testicle's element/ there is nothing but element/script.js and its test.
- scriptDetail, settingsPanel and statusBox each stand once under spirit/element/, by name, a folder with its script.js and
  its test.
- The suite search stands under spirit/element/ with its list and row, the test search (named testicle) with its list, row
  and detail, each with its test.
- The status words stand under spirit/element/ (a folder whose name ends in words), with their test; words.js and its test
  are gone from the app root.
- No production file names the old element paths or words.js.

## The script panel: three dates and three buttons (goal/G49.59, box v21)

*"the script detail panel, above its list of suites, will show the full script name, as a title; script last modified, own suite
last modified, own md file last modified dates: each the modified time of its file"*; *"three buttons: [Script] the script.js,
[Test] its own test/script.js, [📖Document] its test/script.md. Each opens a new tab in testicle named by the file's full path (a
second click activates the tab it opened)"*; *"[Script] and [Test] show the file in the CodeMirror element, read only; [📖Document]
shows a prettily decorated test/script.md in spirit.element.mdViewer"*; the document tab has the same header info.

- A script's tab holds the three buttons above its list of suites, and three lines named script last modified, own suite last
  modified and own md file last modified, each holding the file's modified time painted by spirit/time/script.js local(ms).
- A press on Test opens one more tab, active and closable, named by the own test's full path, showing its text read only in
  CodeMirror; a second press opens none: it makes that tab active. Document: the same, named by the md file's full path, its
  heading drawn as a heading by mdViewer, the three dates shown on it too. Script: one more tab showing the script's text.
- NOT ASKED, for the box: the Script tab's name (the script's own tab already bears that path), and a script the page is never
  served, whose [Script] button says so: for the owner every file loads since goal/G49.63.
- Its test must try to break: a button missing or below the suites; a date blank, or painted by anything but the shared painter;
  a second press opening a second tab; CodeMirror editable; the md shown as raw text.
- Tab labels (Andy, 11:57): the original script tab as is; the test script tab 🔴 and the containing folder's name; the document tab 📖 and it; the
  script source tab ✏️ and it. Judged on a script.js, whose containing folder is panel.

## The tab buttons and the new tabs' room (Andy, 2026-12-09 13:17)

- The three buttons of the script panel that open the script, test and document tabs carry the icon of their tab: ✏️ Script, 🔴 Test, 📖 Document.
- The Test, Document and Source tabs fill their pane: the CodeMirror, or the markdown view, reaches the bottom and right edge of the tab's box, to two pixels.

## What its test must try to break

A button with no icon; a view that stops short of its box, a gap left under it.

goal/G49.65 (box v44), the Cognitive tab: a file search panel showing `test/script.json` files and no other file; a click on one opens a closable tab "🧠 script-folder-name" with a table, one row per gap of the file's `cognitive` object (severity, confidence, the gap, the quote); there is one object, no older run.

- The panel's second switch is scriptJson, off at the start; one press sets it true at the node and leaves interactive as it was (goal/G49.60).

- The two views of a script.json fill their pane (Andy, goal/G49.60: *"the script.json tabs don't fill up their container"*): the 🧠 folder tab's content and the 📖 branch folder tab's CodeMirror reach the pane's bottom and right edge, within 2 px, as the Test, Document and Source tabs do.

## Clear generated info (goal/G49.60, box v46)

Andy: *"in testicle ui where the runAll button is"*, *"must only appear in manual mode"*, two presses.

- The run panel (the 🏃‍♂️ icon) holds a button Clear generated info in manual mode, and none in auto.
- The run panel holds a button Publish data (goal/G49.60, issue 3; Andy: *"give me access to a fixed publishdata in the testicle ui in the run panel of the testicle workbench"*) in a row form of its own beside Run all, in both modes: three row forms in auto, four in manual. One press calls the publishdata run verb once, with no arguments; the test stands in for the verb on the page, so no real run starts. The tests open the panel only when it is closed, since the icon toggles it.
- One press clears nothing: it arms the button, its words change; a second press within ten seconds has the node clear (`script.json.clear`): every `test/script.json` keeps only its spec root.
- The first press disarms after ten seconds: a press after them only arms again.

- Clear generated info is a rowForm like the rows above it (Andy: *"forget how to make a fucking rowForm?"*): the panel has three `shell-row-form` rows with it in manual, its button inside the form, with an icon and a line of words.

- The run panel as drawn (Andy: *"IF THE SPEC SAYS: A BUTTON TO RUN A SPECIFIC JOB, WHY ON MOTHERFUCKING EARTH WOULD A DROPDOWN BE ALLOWED?"*): the button Run of the job named Gaps beside Run all, and not one select, input, textarea, combobox or search field in the pane, nothing saying choose a script, no Doc staleness.

- The Publish data row follows the publishdata job after the press (goal/G49.60): *step n of 4: <text>* while it reports progress, *failed: <why>* when it fails, *finished* when it completes; three tests feed a job to the page with the client's takeJob after the panel is open, and a row that never repaints fails all three.
- The Publish data row says *cancelled* when its job is cancelled or stopped, and no step stays on it (goal/G49.70, CW and wsl); a mutation that drops the case fails both tests.

- The Publish data row form while its job runs and when it ends (goal/G49.70, Andy: *"while running the row form ALWAYS offers a cancel/abort button. when a job ends, the row form displays canceled|finished|failed for 5 seconds"*): while the publishdata job runs, the row form's button is a Cancel and no Publish data button stands beside it; one press of it calls `spirit.job.cancel` once with the job's id (the test sets `cancel` on the job module of the page, so the call has to be read from the module when pressed); when the job ends, the row says *finished*, *cancelled* or *failed: <reason>* for five seconds (between four and eight seconds in the test), then is as before the run: the words of what it does and the Publish data button, no Cancel. The older row tests find the row by its 📝 icon, not by its start button, which reads Cancel while a job runs. Run all and Clear generated info are exempt: Run all marks and returns, Clear starts no job. The gaps row form is tested in its own element.

- The status tab (goal/G49.70, Andy: *"a fixed tab [🕵status]"*, tiles *"using the spirit.element.monitor format"*): a fixed tab, labelled with 🕵 and the word status, is in the workbench at the start and has no close button. Selected, it shows four value tiles, Unclassified ❓, Red 🔴, Blue 🔵 and Need running 📋, and no other tile while no job runs; they show the testicle client's monitor row, unclassified `owed.classifications`, need running `owed.suites`, red `reds`, blue `blues`, and write again at once when the row does. Below the tiles a row stands for each job that runs and for none that does not: its label and its latest words, for Publish data *step n of m: its words*, for gaps its text as it is. The tests feed the monitor row and the jobs to the page with the client's `takeJob`. Not tested yet, because the box names no way for the page to receive an ETA message: the ETA tiles, and what a job row does when its job ends.

