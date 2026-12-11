# Test state: wsl

## The files with the most severe reds

A red is a check that failed. Each row is one file: how many reds it has, and its most severe one. Severity is from 0 to 1, how much the check matters.

| | File | Reds | Highest severity | Its most severe red | Checked |
|---|---|---|---|---|---|
| ❌ | `spirit/element/markdownIt/lib/markdown-it.umd.min.js` | 1 | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 11, 2026, 12:30 UTC |
| ❌ | `spirit/fs/chokidar/handler.js` | 1 | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 11, 2026, 12:30 UTC |
| ❌ | `spirit/fs/chokidar/index.js` | 1 | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 11, 2026, 12:30 UTC |
| ❌ | `spirit/fs/readdirp/index.js` | 1 | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 11, 2026, 12:30 UTC |
| ❌ | `spirit/app/file/element/script.js` | 39 | 0.70 | `spirit/app/file/element/test/script.js` Save sits in a bubble of the kind rowForm uses | Friday, December 11, 2026, 11:49 UTC |
| ❌ | `spirit/app/backup/script.js` | 1 | 0.60 | `spirit/testicle/run/node/script.js` every garbage call to its branch is refused by the sender and by the node with the same code and the same words | Friday, December 11, 2026, 13:34 UTC |
| ❌ | `spirit/app/publishData/script.js` | 1 | 0.60 | `spirit/testicle/run/node/script.js` every garbage call to its branch is refused by the sender and by the node with the same code and the same words | Friday, December 11, 2026, 12:53 UTC |
| ❌ | `spirit/app/pullOrigin/script.js` | 1 | 0.60 | `spirit/testicle/run/node/script.js` every garbage call to its branch is refused by the sender and by the node with the same code and the same words | Friday, December 11, 2026, 12:54 UTC |
| ❌ | `spirit/app/pushOrigin/script.js` | 1 | 0.60 | `spirit/testicle/run/node/script.js` every garbage call to its branch is refused by the sender and by the node with the same code and the same words | Friday, December 11, 2026, 12:54 UTC |
| ❌ | `spirit/relay/server/script.js` | 1 | 0.60 | `spirit/relay/server/test/script.js` a stranger's search on the relay is neither matched nor answered by the owner's own name, the face logins, the email or emailVer | Friday, December 11, 2026, 11:45 UTC |

**Written Friday, December 11, 2026, 13:35 UTC on WSL Andy VSCode by publishData at `24ce71f24`, from this node's testicle.db; no suite was re-run.**

49216 tests, 49136 green, 80 red.

## Cognitive

A model's gaps in the documentation, not failing tests; they are not counted above.

none

## Red

Every other red, one row each, the most severe first. The ones in the table above are not listed again.

| | File | Severity | Red | Checked |
|---|---|---|---|---|
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` blob.zzq opens in fstat, its facts shown | Friday, December 11, 2026, 11:49 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` clip.mp4 is shown apart from fstat, its name only in the bar and no facts | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` clip.mp4 opens in the media viewer, as a video | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` in a pane 300 by 900 it is shrunk, not cropped | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` its ✕ shows the list again | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` notes.txt is named only in the bar, with no title line and no facts | Friday, December 11, 2026, 11:49 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` notes.txt opens in text, no media | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` pic.png is shown apart from fstat, its name only in the bar and no facts | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` pic.png opens in the media viewer, as an img | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` song.mp3 is shown apart from fstat, its name only in the bar and no facts | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` song.mp3 opens in the media viewer, as an audio | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` the 2400 by 1600 picture pic.png is opened and drawn | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` the Save row is inline and folds: in a pane 120px wide nothing of it goes past its edge | Friday, December 11, 2026, 11:49 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` the facts read top down as MIME type, size, changed and created | Friday, December 11, 2026, 11:49 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` the file with two matches ranks above the one with one | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` the list is as it was left, its words kept | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` the list is out of view while the file is over it | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` the opened text covers all of Files, with one bar in view reading ✏️ Text Editor: notes.txt | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` the text opens with the words marked | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/app/file/element/test/script.js` what is marked is the word searched | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every pictograph it draws lies inside the icon element | Thursday, December 10, 2026, 16:31 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field typed into reaches the node, saved when it is left or sent by the button beside it | Friday, December 11, 2026, 12:55 UTC |
| ❌ | `spirit/app/cognitiveJob/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Friday, December 11, 2026, 12:55 UTC |
| ❌ | `spirit/app/cognitiveJob/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, every input it draws has a maxlength | Friday, December 11, 2026, 12:55 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Friday, December 11, 2026, 12:55 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, every input it draws has a maxlength | Friday, December 11, 2026, 12:55 UTC |
| ❌ | `spirit/element/search/branch/selector/script.js` | 0.40 | `spirit/element/test/search-child-general.js` a search whose detail is never opened has no detail | Friday, December 4, 2026, 11:53 UTC |
| ❌ | `spirit/job/peerBranchSearch/cgi/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Friday, December 11, 2026, 13:24 UTC |
| ❌ | `spirit/job/peerBranchSearch/cgi/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every general test is <file>-<child \| sibling>-<general \| node \| browser>.js, and no other | Friday, December 11, 2026, 13:24 UTC |
| ❌ | `spirit/job/peerBranchSearch/client/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Friday, December 11, 2026, 13:24 UTC |
| ❌ | `spirit/job/peerBranchSearch/client/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every general test is <file>-<child \| sibling>-<general \| node \| browser>.js, and no other | Friday, December 11, 2026, 13:24 UTC |
| ❌ | `spirit/job/peerBranchSearch/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Friday, December 11, 2026, 13:24 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/testicle/run/none/script.js` each input field it makes is handed to fieldInput.attach with the full path of its field's type file | Friday, December 11, 2026, 13:27 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Friday, December 11, 2026, 13:27 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it requires, by its full path, the type file of every field it hands to fieldInput.attach | Friday, December 11, 2026, 13:27 UTC |
| ❌ | `spirit/testicle/test/any/dateColumnRules/script.js` | 0.40 | `spirit/testicle/run/none/script.js` its code skips no node_modules by its own name | Friday, December 11, 2026, 13:28 UTC |
| ❌ | `spirit/testicle/test/any/dateMigrationRules/script.js` | 0.40 | `spirit/testicle/run/none/script.js` its code skips no node_modules by its own name | Friday, December 11, 2026, 13:28 UTC |
| ❌ | `spirit/testicle/test/any/datePainterRules/script.js` | 0.40 | `spirit/testicle/run/none/script.js` its code skips no node_modules by its own name | Friday, December 11, 2026, 13:28 UTC |
| ❌ | `spirit/testicle/test/any/dateVerbRules/script.js` | 0.40 | `spirit/testicle/run/none/script.js` its code skips no node_modules by its own name | Friday, December 11, 2026, 13:28 UTC |
| ❌ | `spirit/testicle/test/any/dateWriterRules/script.js` | 0.40 | `spirit/testicle/run/none/script.js` its code skips no node_modules by its own name | Friday, December 11, 2026, 13:28 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` blob.zzq is shown under one bar in view, ending in its name | Friday, December 11, 2026, 11:49 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` blob.zzq shows in fstat alone, with no text and no media | Friday, December 11, 2026, 11:49 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` clip.mp4 has one bar, 📹 Media Viewer: clip.mp4, with the file's own icon | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` clip.mp4 shows its whole self, the file picker too, and no text | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` fstat has no Open with in it | Friday, December 11, 2026, 11:49 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` fstat has no name line: blob.zzq is named once, in the bar | Friday, December 11, 2026, 11:49 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` fstat shows no annotations | Friday, December 11, 2026, 11:49 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` in a pane 1200 by 300 it is shrunk, not cropped | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` in a pane 1200 by 300 the picture stays inside it both ways, under its bar, still in view | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` in a pane 300 by 200 it is shrunk, not cropped | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` in a pane 300 by 200 the picture stays inside it both ways, under its bar, still in view | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` in a pane 300 by 900 the picture stays inside it both ways, under its bar, still in view | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` in contents both files holding the word are found, ranked above the files it misses | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` pic.png has one bar, 🌇 Media Viewer: pic.png, with the file's own icon | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` pic.png shows its whole self, the file picker too, and no text | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` song.mp3 has one bar, 🔊 Media Viewer: song.mp3, with the file's own icon | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` song.mp3 shows its whole self, the file picker too, and no text | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the opened text shows its whole self, the file picker too, also when launched from Files | Friday, December 11, 2026, 11:48 UTC |
| ❌ | `spirit/element/search/script.js` | 0.20 | `spirit/testicle/run/none/script.js` every title is one plain string, nothing built into it | Friday, December 11, 2026, 13:22 UTC |
| ❌ | `spirit/element/search/suite/row/script.js` | 0.20 | `spirit/element/search/suite/row/test/script.js` the suite cell names the suite by the folder it tests, escaped: spirit/<a> for spirit/<a>/test/script.js | Friday, December 11, 2026, 12:05 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` its list in its root shows the suites of the script it is given, and of no other | Friday, December 11, 2026, 13:08 UTC |
| ❌ | `spirit/job/peerBranchSearch/cgi/script.js` | 0.20 | `spirit/testicle/run/none/script.js` every production script has its own test | Friday, December 11, 2026, 13:27 UTC |
| ❌ | `spirit/job/peerBranchSearch/cgi/script.js` | 0.20 | `spirit/testicle/run/none/script.js` the module handed has test files of its own, and they are read | Friday, December 11, 2026, 13:24 UTC |
| ❌ | `spirit/job/peerBranchSearch/cgi/script.js` | 0.20 | `spirit/testicle/run/none/script.js` there are suites to judge | Friday, December 11, 2026, 13:24 UTC |
| ❌ | `spirit/job/peerBranchSearch/client/script.js` | 0.20 | `spirit/testicle/run/none/script.js` every production script has its own test | Friday, December 11, 2026, 13:27 UTC |
| ❌ | `spirit/job/peerBranchSearch/client/script.js` | 0.20 | `spirit/testicle/run/none/script.js` the module handed has test files of its own, and they are read | Friday, December 11, 2026, 13:24 UTC |
| ❌ | `spirit/job/peerBranchSearch/client/script.js` | 0.20 | `spirit/testicle/run/none/script.js` there are suites to judge | Friday, December 11, 2026, 13:24 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` search answers items and more, and finds a row by text of its label | Friday, December 11, 2026, 12:05 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` the node in spirit/server/script.js, startNode(), asks the disc for no file and lists no folder: no existsSync, no readdirSync | Friday, December 11, 2026, 12:57 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` the verbs that act took the whole garbage, bad strings, missing, extraneous and pairs, without crashing or hanging | Friday, December 11, 2026, 12:57 UTC |
