# Test state: wsl

## The files with the most severe reds

A red is a check that failed. Each row is one file: how many reds it has, and its most severe one. Severity is from 0 to 1, how much the check matters.

| | File | Reds | Highest severity | Its most severe red | Checked |
|---|---|---|---|---|---|
| ❌ | `spirit/app/testicle/element/script.js` | 51 | 0.90 | `spirit/app/testicle/element/test/script.js` a change of the words of the job writes into the same element: the row is not replaced | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 14 | 0.90 | `spirit/app/desk/element/desk/test/script.js` no check starts while another check still runs | Wednesday, December 30, 2026, 14:23 UTC |
| ❌ | `spirit/app/desk/element/deskDetails/script.js` | 6 | 0.90 | `spirit/app/desk/element/deskDetails/test/script.js` no check starts while another check still runs | Wednesday, December 30, 2026, 20:22 UTC |
| ❌ | `spirit/job/engine/script.js` | 4 | 0.90 | `spirit/job/engine/test/script.js` a one-shot app that is running ticks while its process lives | Thursday, December 31, 2026, 16:36 UTC |
| ❌ | `spirit/element/search/icon/list/script.js` | 3 | 0.90 | `spirit/testicle/restart/test/script.js` a fresh starred face has the set too | Tuesday, December 29, 2026, 06:48 UTC |
| ❌ | `spirit/script.js` | 3 | 0.90 | `spirit/test/script.js` a stream with no event for 5 s is reset, and the page opens a new one by itself | Thursday, December 31, 2026, 16:37 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 2 | 0.90 | `spirit/app/agent/run/test/script.js` an agent run whose answer is not in when its time budget runs out makes its callback as not answered, too slow, with no answer,  | Thursday, December 31, 2026, 16:37 UTC |
| ❌ | `spirit/app/testicle/job/analyze/script.js` | 2 | 0.90 | `spirit/app/testicle/job/analyze/test/script.js` started while testicle.db is held by a write for 2 s, it waits and answers, never failing on a lock | Wednesday, December 30, 2026, 13:15 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 2 | 0.90 | `spirit/app/testicle/job/publishdata/cgi/test/script.js` published again, publishdata exits 0 though the origin moved on | Thursday, December 31, 2026, 16:36 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 2 | 0.90 | `spirit/element/busyButton/test/script.js` the page presses its buttons | Wednesday, December 30, 2026, 12:51 UTC |

**Written Thursday, December 31, 2026, 18:45 UTC on andy-wsl by publishdata at `74b02667b`, from this node's testicle database; no suite was re-run.**

32846 tests, 32706 green, 140 red.

## Cognitive

A model's gaps in the documentation, not failing tests; they are not counted above.

none

## Red

Every other red, one row each, the most severe first. The ones in the table above are not listed again.

| | File | Severity | Red | Checked |
|---|---|---|---|---|
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.90 | `spirit/app/desk/element/desk/test/script.js` the List draws the done item's Close | Wednesday, December 30, 2026, 14:23 UTC |
| ❌ | `spirit/app/desk/element/deskDetails/script.js` | 0.90 | `spirit/app/desk/element/deskDetails/test/script.js` the item detail shows a Review button | Wednesday, December 30, 2026, 20:22 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.90 | `spirit/app/icons/element/test/script.js` an Add writes the new glyph with its keywords, split at the commas | Wednesday, December 30, 2026, 12:49 UTC |
| ❌ | `spirit/app/monitor/element/script.js` | 0.90 | `spirit/app/monitor/element/test/script.js` after destroy, a later reading paints nothing | Wednesday, December 30, 2026, 12:50 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.90 | `spirit/app/testicle/element/test/script.js` a finished publishdata job shows nothing: the row form is at once as it was before the run | Thursday, December 31, 2026, 16:33 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.90 | `spirit/app/testicle/element/test/script.js` a row of the status tab is drawn once and kept: an update of another job and a tick of this one redraw nothing, the very same el | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.90 | `spirit/app/testicle/element/test/script.js` the Gaps row of the status tab lives by the node's ticks of its job: with no new row each tick keeps it and renews its five seco | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.90 | `spirit/app/testicle/element/test/script.js` the Publish data row of the status tab lives by the node's ticks of its job: with no new row each tick keeps it and renews its f | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.90 | `spirit/app/testicle/element/test/script.js` the three buttons that open the script, test and document tabs each carry their tab's icon: ✏️ Script, 🔴 Test, 📖 Docum | Thursday, December 31, 2026, 16:33 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.90 | `spirit/app/testicle/element/test/script.js` the tile ETA gaps of spirit.app.testicle.cognitive.job.gaps goes within eight seconds when its job reports nothing more, with no | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.90 | `spirit/app/testicle/element/test/script.js` the tile ETA gaps of spirit.app.testicle.cognitive.job.gaps lives by the node's ticks of the job and by nothing else: each updat | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.90 | `spirit/app/testicle/element/test/script.js` the tile ETA gaps stays for the whole run of spirit.app.testicle.cognitive.job.gaps: a dash while the running job has no figure  | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.90 | `spirit/app/testicle/element/test/script.js` the tile ETA publish of spirit.app.testicle.job.publishdata goes within eight seconds when its job reports nothing more, with no | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.90 | `spirit/app/testicle/element/test/script.js` the tile ETA publish of spirit.app.testicle.job.publishdata lives by the node's ticks of the job and by nothing else: each updat | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.90 | `spirit/app/testicle/element/test/script.js` the tile ETA publish stays for the whole run of spirit.app.testicle.job.publishdata: a dash while the running job has no figure  | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.90 | `spirit/app/testicle/element/test/script.js` while the job spirit.app.testicle.cognitive.job.gaps runs and reports no new row, its tile ETA gaps holds the job's own figure:  | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.90 | `spirit/app/testicle/element/test/script.js` while the job spirit.app.testicle.job.publishdata runs and reports no new row, its tile ETA publish holds the job's own figure:  | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/console/command/script.js` | 0.90 | `spirit/console/command/test/script.js` the first wait starts at the newest row: a match that came before it does not wake it, and it times out | Wednesday, December 30, 2026, 18:06 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.90 | `spirit/contact/faceHome/test/script.js` every app on the home desktop is on the starred face | Thursday, December 31, 2026, 16:36 UTC |
| ❌ | `spirit/element/chatPane/script.js` | 0.90 | `spirit/element/chatPane/test/script.js` a provider that does not answer which is loaded gets the line within a few seconds, and the pane says it could not check | Wednesday, December 30, 2026, 12:52 UTC |
| ❌ | `spirit/element/chatPane/script.js` | 0.90 | `spirit/element/chatPane/test/script.js` while it waits, the pane counts the time waited | Wednesday, December 30, 2026, 12:52 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.90 | `spirit/element/faceForm/test/script.js` the page lays out its forms | Wednesday, December 30, 2026, 12:52 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.90 | `spirit/element/introSpector/test/script.js` the form says choose a branch | Wednesday, December 30, 2026, 12:52 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.90 | `spirit/element/joinForm/test/script.js` the page lays out its forms | Wednesday, December 30, 2026, 12:52 UTC |
| ❌ | `spirit/element/monitor/job/connections/script.js` | 0.90 | `spirit/element/monitor/job/connections/test/script.js` mounted, it is a value tile: its icon 🔌 drawn by the icon element, and its label Connections | Wednesday, December 30, 2026, 12:52 UTC |
| ❌ | `spirit/element/monitor/job/delay/script.js` | 0.90 | `spirit/element/monitor/job/delay/test/script.js` mounted, it is a value tile: its icon 🔁 drawn by the icon element, and its label Event loop delay | Wednesday, December 30, 2026, 12:53 UTC |
| ❌ | `spirit/element/monitor/job/uptime/script.js` | 0.90 | `spirit/element/monitor/job/uptime/test/script.js` its value is how long the node has run, in its two largest units, from the spirit job's stats | Wednesday, December 30, 2026, 12:53 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.90 | `spirit/element/search/app/rowFormAppActive/test/script.js` it loads through spirit.requireScript and is placed on the spirit object at its path, spirit.element.search.app.rowFormAppActive | Wednesday, December 30, 2026, 19:13 UTC |
| ❌ | `spirit/element/search/contact/row/script.js` | 0.90 | `spirit/element/search/contact/row/test/script.js` the face's desktop is drawn with Contacts on it | Wednesday, December 30, 2026, 10:17 UTC |
| ❌ | `spirit/element/search/grant/detail/script.js` | 0.90 | `spirit/element/search/grant/detail/test/script.js` it has a Revoke button | Wednesday, December 30, 2026, 12:54 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.90 | `spirit/element/search/job/detail/test/script.js` it shows spirit.fs, running | Wednesday, December 30, 2026, 12:54 UTC |
| ❌ | `spirit/element/search/provider/row/script.js` | 0.90 | `spirit/element/search/provider/row/test/script.js` create answers a row of kind provider that paints icon, label and url | Thursday, December 31, 2026, 16:29 UTC |
| ❌ | `spirit/element/search/script.js` | 0.90 | `spirit/element/search/test/script.js` a sort the other way moves the same five row elements back, reversed | Thursday, December 31, 2026, 16:36 UTC |
| ❌ | `spirit/element/search/script.js` | 0.90 | `spirit/element/search/test/script.js` where each tile stands in the 800 px box is read | Thursday, December 31, 2026, 16:36 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.90 | `spirit/element/search/suite/test/script.js` destroy lets its list go: a suite row testicle pushes after, which a live selector draws, draws nothing in it | Wednesday, December 30, 2026, 19:06 UTC |
| ❌ | `spirit/element/table/persona/row/script.js` | 0.90 | `spirit/element/table/persona/row/test/script.js` in the editor, Temperature stands on one slider from 0 to 2, saying "model default" while unset, and a new persona holds -1 | Wednesday, December 30, 2026, 12:56 UTC |
| ❌ | `spirit/job/engine/script.js` | 0.90 | `spirit/job/engine/test/script.js` a one-shot app that runs again within two seconds of its process ending never has its row say end between the two runs | Thursday, December 31, 2026, 16:36 UTC |
| ❌ | `spirit/job/engine/script.js` | 0.90 | `spirit/job/engine/test/script.js` for a job it holds running the node sends a tick, {id, alive: true}, about once a second: three or more in four and a half secon | Thursday, December 31, 2026, 16:36 UTC |
| ❌ | `spirit/job/engine/script.js` | 0.90 | `spirit/job/engine/test/script.js` the node stops a one-shot app's ticks within three seconds of its process ending, though its row stays | Thursday, December 31, 2026, 16:36 UTC |
| ❌ | `spirit/job/peerbranchsearch/cgi/script.js` | 0.90 | `spirit/job/peerbranchsearch/cgi/test/script.js` a server app as targetBranch gets the same list as a cgi app | Wednesday, December 30, 2026, 12:56 UTC |
| ❌ | `spirit/job/peerbranchsearch/cgi/script.js` | 0.90 | `spirit/job/peerbranchsearch/cgi/test/script.js` run {targetBranch} writes targetBranch's remote.json: the contacts that let this node in, one that says owner-only among them | Wednesday, December 30, 2026, 12:56 UTC |
| ❌ | `spirit/peer/relay/key/script.js` | 0.90 | `spirit/peer/relay/key/test/script.js` a relay row is there to report on | Wednesday, December 30, 2026, 15:23 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.90 | `spirit/testicle/restart/test/script.js` two scratch nodes come up seated on one scratch relay, A its owner and B a member by A's invite | Thursday, December 31, 2026, 16:57 UTC |
| ❌ | `spirit/relay/script.js` | 0.90 | `spirit/relay/test/script.js` logged in, the face draws the home node's shell | Thursday, December 31, 2026, 17:03 UTC |
| ❌ | `spirit/testicle/headLessChrome/script.js` | 0.90 | `spirit/testicle/restart/test/script.js` the world hands its node out on asking: the first run to ask gets it as it stands, and asking again in that run leaves it alone | Thursday, December 31, 2026, 16:57 UTC |
| ❌ | `spirit/testicle/run/node/script.js` | 0.90 | `spirit/testicle/run/node/script.js` some of the product scripts load on the node | Thursday, December 31, 2026, 17:21 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.90 | `spirit/testicle/run/none/test/script.js` handed one node and one Chrome, the runner and every rule it runs start no other node and no other Chrome: desk's script.js run, | Wednesday, December 30, 2026, 19:56 UTC |
| ❌ | `spirit/testicle/test/any/pollutionRules/script.js` | 0.90 | `spirit/testicle/test/any/pollutionRules/test/script.js` a node script that assigns a name onto global is red on the global object check | Wednesday, December 30, 2026, 19:12 UTC |
| ❌ | `spirit/testicle/test/any/pollutionRules/script.js` | 0.90 | `spirit/testicle/test/any/pollutionRules/test/script.js` a node script that puts a name on the global object only after it has loaded, in a timer, is red on the global object check | Wednesday, December 30, 2026, 19:12 UTC |
| ❌ | `spirit/testicle/test/browser/formRules/script.js` | 0.90 | `spirit/testicle/test/browser/formRules/test/script.js` a field saved through the page's one door, spirit's transport, is answered by the rules' stand-in at once, with no node | Thursday, December 31, 2026, 16:02 UTC |
| ❌ | `spirit/trafficLog/script.js` | 0.90 | `spirit/trafficLog/test/script.js` a new log on the same home starts after the highest time already written, so a restart reuses no position | Wednesday, December 30, 2026, 15:24 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.80 | `spirit/app/agent/run/test/script.js` the app servers of the run node survive it: each the same process from before | Thursday, December 31, 2026, 16:37 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.80 | `spirit/app/desk/element/desk/test/script.js` it ends on its own, neither hung nor crashed | Wednesday, December 30, 2026, 14:23 UTC |
| ❌ | `spirit/app/desk/element/deskDetails/script.js` | 0.80 | `spirit/app/desk/element/deskDetails/test/script.js` it ends on its own, neither hung nor crashed | Wednesday, December 30, 2026, 20:22 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.80 | `spirit/app/manager/test/script.js` the app servers of the run node survive it: each the same process from before | Thursday, December 31, 2026, 16:36 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` Erase All Data is a rowForm like the Run rows: an icon and the button in one shell-row-form, and no line of words | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` a failed suite run shows failed in the Run All Suites row for five seconds, then the button is back | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` a monitor row with a run and no ttl gives no ETA tile, and a row with no run takes the tile away | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` a new ttl in the monitor row writes the ETA tile again at once | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` a test row with no ms, as a search serves it, leaves time/test the average of the rows that carry one | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` it ends on its own, neither hung nor crashed | Thursday, December 31, 2026, 16:33 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` the four tiles show the monitor row: unclassified the classifications owed, need running the suites owed, red the reds and blue  | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` the status tab shows a tile time/test with the average ms of the 128 test rows most recently tested, it changes with each new te | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` the status tab shows four tiles, Unclassified ⚪, Red 🔴, Blue 🔵 and Need running 🟢 (as the status bar shows it), each  | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` the workbench holds a fixed tab with the 🕵 icon and the word status, there at the start, with no close button | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` typing spirit/search/string in the 📖 panel finds its test/script.json: a script with no client and no branch of its own is fi | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` when the job ends its ETA tile goes | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` while a rule suite runs on a script, the running row lists the rule suite's whole file and the script's whole file: Running: spi | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` while a suite runs, the status tab shows one row Running: with the suite's whole file and the seconds since the suite started, c | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` while testicle's stream says its world is broken, the status tab shows one row, Paused, with the stream's words, and a row with  | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` while the classifier runs, the status tab shows one row Classifying: with the whole file of the script being classified and the  | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` while the gaps job runs the status tab holds a row with its label and its text as the job gives it, the position and the time le | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` while the job spirit.app.testicle.cognitive.job.gaps runs with app.job.eta in its row, the status tab shows a tile ETA gaps with | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` while the job spirit.app.testicle.job.publishdata runs with app.job.eta in its row, the status tab shows a tile ETA publish with | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` while the monitor row says a classify run runs and carries ttl, the status tab shows the one tile ETA with ⏳ and the ttl as sp | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` while the monitor row says a suite run runs and carries ttl, the status tab shows the one tile ETA with ⏳ and the ttl as spiri | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` while the publishdata job runs the status tab holds a row with its label and its latest words as the run panel shows them: step  | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` with no job running the status tab holds no job row: neither Publish data nor Gaps is named in it | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` it ends on its own, neither hung nor crashed | Wednesday, December 30, 2026, 12:51 UTC |
| ❌ | `spirit/app/testicle/pages/script.js` | 0.80 | `spirit/testicle/restart/test/script.js` it ends on its own, neither hung nor crashed | Wednesday, December 30, 2026, 19:19 UTC |
| ❌ | `spirit/app/testicle/server/script.js` | 0.80 | `spirit/app/testicle/server/test/script.js` the app servers of the run node survive it: each the same process from before | Wednesday, December 30, 2026, 19:24 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.80 | `spirit/element/search/app/rowFormAppActive/test/script.js` the app servers of the run node survive it: each the same process from before | Wednesday, December 30, 2026, 19:13 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.80 | `spirit/element/search/app/test/script.js` the app servers of the run node survive it: each the same process from before | Wednesday, December 30, 2026, 14:08 UTC |
| ❌ | `spirit/element/search/icon/list/script.js` | 0.80 | `spirit/testicle/restart/test/script.js` it ends on its own, neither hung nor crashed | Wednesday, December 30, 2026, 19:19 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.80 | `spirit/element/search/suite/list/test/script.js` the app servers of the run node survive it: each the same process from before | Wednesday, December 30, 2026, 19:06 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.80 | `spirit/element/search/suite/test/script.js` the app servers of the run node survive it: each the same process from before | Wednesday, December 30, 2026, 19:06 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.80 | `spirit/element/search/testicle/detail/test/script.js` the app servers of the run node survive it: each the same process from before | Wednesday, December 30, 2026, 19:06 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.80 | `spirit/element/search/testicle/list/test/script.js` the app servers of the run node survive it: each the same process from before | Wednesday, December 30, 2026, 19:03 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.80 | `spirit/element/search/testicle/test/script.js` the app servers of the run node survive it: each the same process from before | Wednesday, December 30, 2026, 19:07 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` it ends on its own, neither hung nor crashed | Wednesday, December 30, 2026, 12:56 UTC |
| ❌ | `spirit/script.js` | 0.80 | `spirit/test/script.js` the app servers of the run node survive it: each the same process from before | Thursday, December 31, 2026, 16:37 UTC |
| ❌ | `spirit/script.js` | 0.80 | `spirit/testicle/run/none/script.js` it ends on its own, neither hung nor crashed | Wednesday, December 30, 2026, 20:08 UTC |
| ❌ | `spirit/server/script.js` | 0.80 | `spirit/server/test/script.js` the app servers of the run node survive it: each the same process from before | Thursday, December 31, 2026, 16:36 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` it ends on its own, neither hung nor crashed | Thursday, December 31, 2026, 16:29 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.70 | `spirit/app/desk/element/desk/test/script.js` the List draws its filter buttons | Wednesday, December 30, 2026, 14:23 UTC |
| ❌ | `spirit/app/desk/element/deskDetails/script.js` | 0.70 | `spirit/app/desk/element/deskDetails/test/script.js` with its Close pressed once, the item is still done and nothing is closed | Wednesday, December 30, 2026, 20:22 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.70 | `spirit/app/testicle/element/test/script.js` a cancelled publishdata job shows cancelled for five seconds, then the row form is as it was before the run | Thursday, December 31, 2026, 16:33 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.70 | `spirit/app/testicle/element/test/script.js` a cancelled suite run shows cancelled in the Run All Suites row for five seconds, then the button is back | Thursday, December 31, 2026, 16:33 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.70 | `spirit/app/testicle/element/test/script.js` a failed publishdata job shows failed for five seconds, then the row form is as it was before the run | Thursday, December 31, 2026, 16:33 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.70 | `spirit/app/testicle/element/test/script.js` a finished suite run shows finished in the Run All Suites row for five seconds, then the button is back | Thursday, December 31, 2026, 16:33 UTC |
| ❌ | `spirit/element/search/icon/list/script.js` | 0.70 | `spirit/testicle/restart/test/script.js` a face with no star reads no set file | Tuesday, December 29, 2026, 06:48 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.70 | `spirit/testicle/scriptClassify/test/script.js` a server script that gives appServer.serve the verbs item.get and model.add has them handed by exposed.set as the exact spirit p | Thursday, December 31, 2026, 16:29 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.70 | `spirit/testicle/scriptClassify/test/script.js` the node script is reported classifyable and told node-only | Thursday, December 31, 2026, 16:28 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.70 | `spirit/testicle/scriptClassify/test/script.js` the script that fails to load is reported not classifyable and told no class | Thursday, December 31, 2026, 16:28 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.60 | `spirit/app/testicle/element/test/script.js` a script.json pressed in that panel opens a tab 📖 with its folder's dotted path, showing the file in CodeMirror | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.60 | `spirit/app/testicle/element/test/script.js` a second press within the ten seconds clears: the file keeps only its spec root | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.60 | `spirit/app/testicle/element/test/script.js` in auto the run panel shows no Erase All Data button, and in manual it is back | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.60 | `spirit/app/testicle/element/test/script.js` in manual, the run panel holds a button Erase All Data beside the runAll form, in the same panel | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.60 | `spirit/app/testicle/element/test/script.js` one press of Erase All Data clears nothing: the files are as they were, and the button says it is armed, its words changed | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.60 | `spirit/app/testicle/element/test/script.js` the first press disarms after ten seconds: a press after them only arms again and clears nothing | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.60 | `spirit/app/testicle/element/test/script.js` the 📖 tab of a script.json fills its pane: the CodeMirror of test/script.json reaches the pane's bottom and right edge | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/desk/element/deskDetails/script.js` | 0.50 | `spirit/app/desk/element/deskDetails/test/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Wednesday, December 30, 2026, 20:22 UTC |
| ❌ | `spirit/app/testicle/job/analyze/script.js` | 0.50 | `spirit/app/testicle/job/analyze/test/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Wednesday, December 30, 2026, 13:15 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.50 | `spirit/app/testicle/job/publishdata/cgi/test/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Thursday, December 31, 2026, 16:36 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.50 | `spirit/element/busyButton/test/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Wednesday, December 30, 2026, 12:51 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.50 | `spirit/element/faceForm/test/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Wednesday, December 30, 2026, 12:52 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.50 | `spirit/element/joinForm/test/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Wednesday, December 30, 2026, 12:52 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/app/testicle/element/test/script.js` pressing 📖 opens a left-pane panel with a search field, its rows every script's record, test/<name>.json, no other file | Friday, December 25, 2026, 14:37 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` [Current Goal Only] is the only filter on by default | Wednesday, December 30, 2026, 14:23 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` pressing [Current Goal Only] again turns both filters off | Wednesday, December 30, 2026, 14:23 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` pressing [Current Goal Only] turns [Goals Only] off | Wednesday, December 30, 2026, 14:23 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` pressing [Goals Only] turns [Current Goal Only] off | Wednesday, December 30, 2026, 14:23 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` the first search asks for the current goal alone | Wednesday, December 30, 2026, 14:23 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` the page shows the current goal and its item when it opens | Wednesday, December 30, 2026, 14:23 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` with [Current Goal Only] on, the List shows the current goal alone | Wednesday, December 30, 2026, 14:23 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` with [Goals Only] on, the List shows the goals and no item | Wednesday, December 30, 2026, 14:23 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` with [Goals Only] on, the search asks for every goal | Wednesday, December 30, 2026, 14:23 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` with both filters off, the List shows every goal's items | Wednesday, December 30, 2026, 14:23 UTC |
| ❌ | `spirit/app/desk/element/deskDetails/script.js` | 0.20 | `spirit/app/desk/element/deskDetails/test/script.js` its Close then stands armed, waiting for the second press | Wednesday, December 30, 2026, 20:22 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` destroy leaves its container empty | Friday, December 25, 2026, 14:37 UTC |
