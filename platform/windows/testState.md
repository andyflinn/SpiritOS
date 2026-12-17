# Test state: windows

## The files with the most severe reds

A red is a check that failed. Each row is one file: how many reds it has, and its most severe one. Severity is from 0 to 1, how much the check matters.

| | File | Reds | Highest severity | Its most severe red | Checked |
|---|---|---|---|---|---|
| ❌ | `spirit/testicle/scriptClassify/script.js` | 23 | 0.90 | `spirit/testicle/scriptClassify/test/script.js` the classifier starts one headless Chrome and one node before it classifies, and nothing it runs starts another: two app element | Thursday, December 17, 2026, 15:52 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 19 | 0.90 | `spirit/testicle/run/none/test/script.js` handed one node and one Chrome, the runner and every rule it runs start no other node and no other Chrome: desk's script.js run, | Thursday, December 17, 2026, 15:32 UTC |
| ❌ | `spirit/testicle/run/node/script.js` | 5 | 0.90 | `spirit/testicle/run/node/test/script.js` handed one node and one Chrome, the runner and every rule it runs start no other node and no other Chrome: desk's script.js run, | Thursday, December 17, 2026, 15:32 UTC |
| ❌ | `spirit/testicle/run/browser/script.js` | 2 | 0.90 | `spirit/testicle/run/browser/test/script.js` handed one node and one Chrome, the runner and every rule it runs start no other node and no other Chrome: two app elements' scr | Thursday, December 17, 2026, 15:33 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 1 | 0.90 | `spirit/app/testicle/engine/test/script.js` while the classifier runs testicle's own stream carries in ttlParts.classify the milliseconds left of the classify run, from abo | Thursday, December 17, 2026, 13:53 UTC |
| ❌ | `spirit/contact/server/script.js` | 32 | 0.80 | `spirit/contact/server/test/script.js` block of this node's own key is refused 400 | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/peer/server/script.js` | 20 | 0.80 | `spirit/peer/server/test/script.js` acquire of this node's own key is refused 400 | Thursday, December 17, 2026, 15:41 UTC |
| ❌ | `spirit/element/mdViewer/script.js` | 8 | 0.80 | `spirit/element/mdViewer/test/script.js` it takes all the room its container gives, however short its text: in a column container its box reaches the bottom and the righ | Thursday, December 17, 2026, 06:27 UTC |
| ❌ | `spirit/app/agent/script.js` | 5 | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 4 | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |

**Written Thursday, December 17, 2026, 16:13 UTC on Andy Flinn, the Monster by publishdata at `496ce39aa`, from this node's testicle.db; no suite was re-run.**

81320 tests, 81038 green, 282 red.

## Cognitive

A model's gaps in the documentation, not failing tests; they are not counted above.

### its documentation says what it does and what its test checks

Each file below does not pass this check: a language model read the script, its test and its documentation and found gaps. Confidence is how sure the model is, severity how much a gap matters, both from 0 to 1, the highest among the gaps of the file's latest run.

| | File | Highest confidence | Highest severity | Checked |
|---|---|---|---|---|
| 🔵 | `spirit/testicle/test/any/oldNameRules/script.js` | 0.90 | 0.70 | Thursday, December 17, 2026, 15:22 UTC |
| 🔵 | `spirit/testicle/test/any/moduleRules/script.js` | 0.60 | 0.60 | Thursday, December 17, 2026, 15:20 UTC |
| 🔵 | `spirit/testicle/test/any/inputFieldRules/script.js` | 0.85 | 0.70 | Thursday, December 17, 2026, 15:20 UTC |
| 🔵 | `spirit/testicle/test/any/elementHomeRules/script.js` | 0.70 | 0.70 | Thursday, December 17, 2026, 15:19 UTC |
| 🔵 | `spirit/testicle/test/any/branchRules/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 15:19 UTC |
| 🔵 | `spirit/testicle/scriptClassify/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 15:18 UTC |
| 🔵 | `spirit/testicle/run/none/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 15:17 UTC |
| 🔵 | `spirit/testicle/pageMount/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 15:17 UTC |
| 🔵 | `spirit/testicle/labNodes/script.js` | 0.90 | 0.70 | Thursday, December 17, 2026, 15:16 UTC |
| 🔵 | `spirit/script.js` | 0.90 | 0.80 | Thursday, December 17, 2026, 15:15 UTC |
| 🔵 | `spirit/limits/script.js` | 0.95 | 0.80 | Thursday, December 17, 2026, 15:14 UTC |
| 🔵 | `spirit/job/run/script.js` | 0.80 | 0.70 | Thursday, December 17, 2026, 15:13 UTC |
| 🔵 | `spirit/job/engine/script.js` | 0.90 | 0.70 | Thursday, December 17, 2026, 15:13 UTC |
| 🔵 | `spirit/element/slider/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 15:12 UTC |
| 🔵 | `spirit/element/search/app/list/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 15:11 UTC |
| 🔵 | `spirit/element/oneShotJobElement/script.js` | 0.80 | 0.60 | Thursday, December 17, 2026, 15:10 UTC |
| 🔵 | `spirit/element/introSpector/script.js` | 0.80 | 0.70 | Thursday, December 17, 2026, 15:10 UTC |
| 🔵 | `spirit/console/command/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 15:09 UTC |
| 🔵 | `spirit/client/script.js` | 0.85 | 0.60 | Thursday, December 17, 2026, 15:09 UTC |
| 🔵 | `spirit/app/testicle/testAll/script.js` | 0.80 | 0.60 | Thursday, December 17, 2026, 15:08 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.90 | 0.80 | Thursday, December 17, 2026, 15:08 UTC |
| 🔵 | `spirit/app/icons/type/object/glyphKeywordsAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 15:01 UTC |
| 🔵 | `spirit/app/icons/type/object/glyphAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 15:01 UTC |
| 🔵 | `spirit/app/desk/type/object/itemsSearchAsk/script.js` | 0.80 | 0.70 | Thursday, December 17, 2026, 15:01 UTC |
| 🔵 | `spirit/app/desk/type/object/itemStatusAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 15:00 UTC |
| 🔵 | `spirit/app/desk/type/object/itemRenameAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 15:00 UTC |
| 🔵 | `spirit/app/desk/type/object/itemAddAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 14:59 UTC |
| 🔵 | `spirit/app/desk/type/object/idAsk/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 14:59 UTC |
| 🔵 | `spirit/app/desk/type/object/goalAddAsk/script.js` | 0.60 | 0.60 | Thursday, December 17, 2026, 14:58 UTC |
| 🔵 | `spirit/app/desk/type/object/deskPressAbandonAsk/script.js` | 0.90 | 0.70 | Thursday, December 17, 2026, 14:58 UTC |
| 🔵 | `spirit/app/desk/type/object/checkSetAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 14:58 UTC |
| 🔵 | `spirit/app/desk/type/object/checkAddAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 14:57 UTC |
| 🔵 | `spirit/app/desk/type/object/chatSearchAsk/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 14:57 UTC |
| 🔵 | `spirit/app/desk/type/object/chatReplyAsk/script.js` | 0.60 | 0.60 | Thursday, December 17, 2026, 14:56 UTC |
| 🔵 | `spirit/app/desk/type/object/chatAddAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 14:56 UTC |
| 🔵 | `spirit/app/desk/type/object/boxWriteAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 14:55 UTC |
| 🔵 | `spirit/app/chat/type/object/lineWriteAsk/script.js` | 0.60 | 0.60 | Thursday, December 17, 2026, 14:55 UTC |
| 🔵 | `spirit/app/chat/type/object/lineReceiveAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 14:54 UTC |
| 🔵 | `spirit/app/chat/type/object/labelKeyPage/script.js` | 0.90 | 0.80 | Thursday, December 17, 2026, 14:54 UTC |
| 🔵 | `spirit/app/chat/type/object/chatSearchAsk/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 14:54 UTC |
| 🔵 | `spirit/app/chat/type/object/chatReadAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 14:53 UTC |
| 🔵 | `spirit/app/agent/run/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 14:53 UTC |
| 🔵 | `spirit/app/adapter/script.js` | 0.60 | 0.60 | Thursday, December 17, 2026, 14:52 UTC |
| 🔵 | `spirit/testicle/test/any/runArgumentsRules/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 10:07 UTC |
| 🔵 | `spirit/testicle/test/any/dateVerbRules/script.js` | 0.80 | 0.60 | Thursday, December 17, 2026, 10:06 UTC |
| 🔵 | `spirit/server/script.js` | 0.95 | 0.80 | Thursday, December 17, 2026, 10:04 UTC |
| 🔵 | `spirit/element/search/script.js` | 1.00 | 0.90 | Thursday, December 17, 2026, 09:56 UTC |
| 🔵 | `spirit/app/testicle/lab/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 09:46 UTC |
| 🔵 | `spirit/app/icons/type/object/iconPage/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 09:45 UTC |
| 🔵 | `spirit/app/icons/type/object/iconFound/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 09:44 UTC |
| 🔵 | `spirit/app/icons/type/object/iconDeleted/script.js` | 0.95 | 0.70 | Thursday, December 17, 2026, 09:44 UTC |
| 🔵 | `spirit/app/icons/type/object/iconChanged/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 09:44 UTC |
| 🔵 | `spirit/app/icons/type/object/iconAdded/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 09:43 UTC |
| 🔵 | `spirit/app/desk/type/object/newItem/script.js` | 0.80 | 0.50 | Thursday, December 17, 2026, 09:43 UTC |
| 🔵 | `spirit/app/desk/type/object/itemPage/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 09:42 UTC |
| 🔵 | `spirit/app/desk/type/object/itemFacts/script.js` | 0.90 | 0.60 | Thursday, December 17, 2026, 09:42 UTC |
| 🔵 | `spirit/app/desk/type/object/itemChecks/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 09:41 UTC |
| 🔵 | `spirit/app/desk/type/object/itemChat/script.js` | 0.90 | 0.80 | Thursday, December 17, 2026, 09:41 UTC |
| 🔵 | `spirit/app/desk/type/object/itemBox/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 09:40 UTC |
| 🔵 | `spirit/app/desk/type/object/change/script.js` | 0.90 | 0.60 | Thursday, December 17, 2026, 09:40 UTC |
| 🔵 | `spirit/app/desk/type/object/boxWritten/script.js` | 0.90 | 0.60 | Thursday, December 17, 2026, 09:39 UTC |
| 🔵 | `spirit/app/chat/type/object/lineWritten/script.js` | 0.80 | 0.50 | Thursday, December 17, 2026, 09:39 UTC |
| 🔵 | `spirit/app/chat/type/object/lineKept/script.js` | 0.90 | 0.70 | Thursday, December 17, 2026, 09:38 UTC |
| 🔵 | `spirit/trafficLog/script.js` | 0.90 | 0.80 | Thursday, December 17, 2026, 08:23 UTC |
| 🔵 | `spirit/time/script.js` | 1.00 | 0.80 | Thursday, December 17, 2026, 08:22 UTC |
| 🔵 | `spirit/testicle/testReport/script.js` | 1.00 | 1.00 | Thursday, December 17, 2026, 08:21 UTC |
| 🔵 | `spirit/testicle/testModule/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 08:17 UTC |
| 🔵 | `spirit/testicle/test/node/testicleCheckRules/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 08:16 UTC |
| 🔵 | `spirit/testicle/test/node/placeRules/script.js` | 0.90 | 0.80 | Thursday, December 17, 2026, 08:16 UTC |
| 🔵 | `spirit/testicle/test/browser/testiclePageRules/script.js` | 0.80 | 0.60 | Thursday, December 17, 2026, 08:15 UTC |
| 🔵 | `spirit/testicle/test/browser/searchPageRules/script.js` | 0.70 | 0.70 | Thursday, December 17, 2026, 08:14 UTC |
| 🔵 | `spirit/testicle/test/browser/placeRules/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 08:14 UTC |
| 🔵 | `spirit/testicle/test/browser/pageRules/script.js` | 0.80 | 0.70 | Thursday, December 17, 2026, 08:13 UTC |
| 🔵 | `spirit/testicle/test/browser/formRules/script.js` | 0.80 | 0.50 | Thursday, December 17, 2026, 08:13 UTC |
| 🔵 | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.90 | 0.60 | Thursday, December 17, 2026, 08:12 UTC |
| 🔵 | `spirit/testicle/test/app/any/singularRules/script.js` | 0.80 | 0.60 | Thursday, December 17, 2026, 08:11 UTC |
| 🔵 | `spirit/testicle/test/app/any/folderRules/script.js` | 0.70 | 0.70 | Thursday, December 17, 2026, 08:11 UTC |
| 🔵 | `spirit/testicle/test/any/verbAnswerRules/script.js` | 0.60 | 0.60 | Thursday, December 17, 2026, 08:10 UTC |
| 🔵 | `spirit/testicle/test/any/searchTreeRules/script.js` | 0.80 | 0.80 | Thursday, December 17, 2026, 08:10 UTC |
| 🔵 | `spirit/testicle/planter/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 08:08 UTC |
| 🔵 | `spirit/testicle/loadProbe/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 08:07 UTC |
| 🔵 | `spirit/testicle/hidden/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 08:06 UTC |
| 🔵 | `spirit/testicle/headLessChrome/script.js` | 0.60 | 0.60 | Thursday, December 17, 2026, 08:05 UTC |
| 🔵 | `spirit/listLimiter/script.js` | 0.80 | 0.70 | Thursday, December 17, 2026, 08:03 UTC |
| 🔵 | `spirit/fs/fileSystem/script.js` | 0.80 | 0.70 | Thursday, December 17, 2026, 08:03 UTC |
| 🔵 | `spirit/element/search/suite/row/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 08:02 UTC |
| 🔵 | `spirit/app/testicle/turn/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 07:50 UTC |
| 🔵 | `spirit/app/testicle/testicle/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 07:50 UTC |
| 🔵 | `spirit/app/testicle/rowsServed/script.js` | 0.90 | 0.70 | Thursday, December 17, 2026, 07:49 UTC |
| 🔵 | `spirit/app/testicle/pages/script.js` | 0.50 | 0.50 | Thursday, December 17, 2026, 07:48 UTC |
| 🔵 | `spirit/app/testicle/job/headlessbrowser/script.js` | 0.90 | 0.70 | Thursday, December 17, 2026, 07:47 UTC |
| 🔵 | `spirit/app/testicle/engine/script.js` | 1.00 | 0.50 | Thursday, December 17, 2026, 07:46 UTC |
| 🔵 | `spirit/app/testicle/engine/repair/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 07:41 UTC |
| 🔵 | `spirit/app/testicle/engine/processes/script.js` | 0.90 | 0.70 | Thursday, December 17, 2026, 07:41 UTC |
| 🔵 | `spirit/app/testicle/element/script.js` | 0.95 | 0.95 | Thursday, December 17, 2026, 07:40 UTC |
| 🔵 | `spirit/app/testicle/client/script.js` | 0.85 | 0.70 | Thursday, December 17, 2026, 07:31 UTC |
| 🔵 | `spirit/testicle/test/app/any/appTreeRules/script.js` | 0.70 | 0.50 | Wednesday, December 16, 2026, 22:13 UTC |
| 🔵 | `spirit/testicle/test/app/any/appAppRules/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 22:12 UTC |
| 🔵 | `spirit/testicle/test/any/verbOpRules/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 22:11 UTC |
| 🔵 | `spirit/testicle/test/any/verbNameRules/script.js` | 0.90 | 0.70 | Wednesday, December 16, 2026, 22:11 UTC |
| 🔵 | `spirit/testicle/test/any/verbIdRules/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 22:09 UTC |
| 🔵 | `spirit/testicle/test/any/vendoredRules/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 22:08 UTC |
| 🔵 | `spirit/testicle/test/any/typeRules/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 22:08 UTC |
| 🔵 | `spirit/testicle/test/any/typeNameRules/script.js` | 0.90 | 0.80 | Wednesday, December 16, 2026, 22:07 UTC |
| 🔵 | `spirit/testicle/test/any/twigRules/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 22:06 UTC |
| 🔵 | `spirit/testicle/test/any/titleRules/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 22:05 UTC |
| 🔵 | `spirit/testicle/test/any/testicleScriptRules/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 22:05 UTC |
| 🔵 | `spirit/testicle/test/any/testReachRules/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 22:04 UTC |
| 🔵 | `spirit/testicle/test/any/searchRunRules/script.js` | 0.70 | 0.70 | Wednesday, December 16, 2026, 22:02 UTC |
| 🔵 | `spirit/testicle/test/any/searchRules/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 22:02 UTC |
| 🔵 | `spirit/testicle/test/any/searchFileRules/script.js` | 0.85 | 0.60 | Wednesday, December 16, 2026, 22:01 UTC |
| 🔵 | `spirit/testicle/test/any/runFolderRules/script.js` | 0.80 | 0.70 | Wednesday, December 16, 2026, 22:01 UTC |
| 🔵 | `spirit/testicle/test/any/pollutionRules/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 21:59 UTC |
| 🔵 | `spirit/testicle/test/any/noFuckingGarbage/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 21:58 UTC |
| 🔵 | `spirit/testicle/test/any/movedFileRules/script.js` | 0.80 | 0.70 | Wednesday, December 16, 2026, 21:58 UTC |
| 🔵 | `spirit/testicle/test/any/mergeRules/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 21:56 UTC |
| 🔵 | `spirit/testicle/test/any/labRules/script.js` | 0.90 | 0.70 | Wednesday, December 16, 2026, 21:55 UTC |
| 🔵 | `spirit/testicle/test/any/labNodeRules/script.js` | 0.70 | 0.80 | Wednesday, December 16, 2026, 21:54 UTC |
| 🔵 | `spirit/testicle/test/any/jobAliveRules/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 21:54 UTC |
| 🔵 | `spirit/testicle/test/any/hashFieldRules/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 21:53 UTC |
| 🔵 | `spirit/testicle/test/any/fullPathRules/script.js` | 0.90 | 0.80 | Wednesday, December 16, 2026, 21:52 UTC |
| 🔵 | `spirit/testicle/test/any/elementCodeRules/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 21:50 UTC |
| 🔵 | `spirit/testicle/test/any/debugRules/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 21:49 UTC |
| 🔵 | `spirit/testicle/test/any/deadPathRules/script.js` | 0.90 | 0.50 | Wednesday, December 16, 2026, 21:49 UTC |
| 🔵 | `spirit/testicle/test/any/dateWriterRules/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 21:47 UTC |
| 🔵 | `spirit/testicle/test/any/datePainterRules/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 21:46 UTC |
| 🔵 | `spirit/testicle/test/any/dateMigrationRules/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 21:45 UTC |
| 🔵 | `spirit/testicle/test/any/dateColumnRules/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 21:44 UTC |
| 🔵 | `spirit/testicle/test/any/commentRules/script.js` | 0.70 | 0.50 | Wednesday, December 16, 2026, 21:44 UTC |
| 🔵 | `spirit/testicle/test/any/codeReadRules/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 21:43 UTC |
| 🔵 | `spirit/testicle/test/any/bucketRules/script.js` | 0.70 | 0.70 | Wednesday, December 16, 2026, 21:42 UTC |
| 🔵 | `spirit/testicle/test/any/branchWordRules/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 21:42 UTC |
| 🔵 | `spirit/testicle/test/any/branchFileRules/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 21:39 UTC |
| 🔵 | `spirit/testicle/scriptClassify/nodeLoad/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 21:38 UTC |
| 🔵 | `spirit/testicle/run/node/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 21:37 UTC |
| 🔵 | `spirit/testicle/run/browser/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 21:37 UTC |
| 🔵 | `spirit/testicle/jobStream/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 21:34 UTC |
| 🔵 | `spirit/testicle/headLessChrome/relayPreload/script.js` | 0.70 | 0.50 | Wednesday, December 16, 2026, 21:33 UTC |
| 🔵 | `spirit/testicle/garbageArguments/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 21:32 UTC |
| 🔵 | `spirit/tempFolder/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 21:31 UTC |
| 🔵 | `spirit/streamSink/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 21:31 UTC |
| 🔵 | `spirit/streamBundle/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 21:30 UTC |
| 🔵 | `spirit/sseClient/script.js` | 0.90 | 0.60 | Wednesday, December 16, 2026, 21:30 UTC |
| 🔵 | `spirit/shell/seal/script.js` | 0.90 | 0.70 | Wednesday, December 16, 2026, 21:29 UTC |
| 🔵 | `spirit/shell/boot/script.js` | 0.80 | 0.80 | Wednesday, December 16, 2026, 21:28 UTC |
| 🔵 | `spirit/server/app/verbs/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 21:22 UTC |
| 🔵 | `spirit/server/app/script.js` | 1.00 | 0.90 | Wednesday, December 16, 2026, 21:21 UTC |
| 🔵 | `spirit/sendMail/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 21:16 UTC |
| 🔵 | `spirit/sendMail/mailgun/script.js` | 0.55 | 0.50 | Wednesday, December 16, 2026, 21:15 UTC |
| 🔵 | `spirit/seenPeers/script.js` | 0.70 | 0.50 | Wednesday, December 16, 2026, 21:15 UTC |
| 🔵 | `spirit/search/string/script.js` | 1.00 | 0.80 | Wednesday, December 16, 2026, 21:14 UTC |
| 🔵 | `spirit/search/object/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 21:11 UTC |
| 🔵 | `spirit/seal/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 21:10 UTC |
| 🔵 | `spirit/router/script.js` | 0.70 | 0.50 | Wednesday, December 16, 2026, 21:09 UTC |
| 🔵 | `spirit/relayUrl/script.js` | 0.50 | 0.40 | Wednesday, December 16, 2026, 21:08 UTC |
| 🔵 | `spirit/relayRequest/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 21:08 UTC |
| 🔵 | `spirit/relayAuth/script.js` | 0.70 | 0.70 | Wednesday, December 16, 2026, 21:07 UTC |
| 🔵 | `spirit/relay/status/script.js` | 0.90 | 0.60 | Wednesday, December 16, 2026, 21:07 UTC |
| 🔵 | `spirit/relay/server/script.js` | 0.95 | 0.90 | Wednesday, December 16, 2026, 21:06 UTC |
| 🔵 | `spirit/relay/script.js` | 0.60 | 0.80 | Wednesday, December 16, 2026, 20:58 UTC |
| 🔵 | `spirit/relay/processor/script.js` | 0.90 | 0.80 | Wednesday, December 16, 2026, 20:57 UTC |
| 🔵 | `spirit/relay/presence/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 20:56 UTC |
| 🔵 | `spirit/relay/peerRank/script.js` | 0.80 | 0.70 | Wednesday, December 16, 2026, 20:55 UTC |
| 🔵 | `spirit/relay/limits/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 20:55 UTC |
| 🔵 | `spirit/relay/invites/script.js` | 0.80 | 0.50 | Wednesday, December 16, 2026, 20:54 UTC |
| 🔵 | `spirit/relay/faceRoute/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 20:54 UTC |
| 🔵 | `spirit/relay/dump/script.js` | 1.00 | 0.90 | Wednesday, December 16, 2026, 20:53 UTC |
| 🔵 | `spirit/relay/configHelper/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 20:52 UTC |
| 🔵 | `spirit/relay/client/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 20:52 UTC |
| 🔵 | `spirit/provider/server/script.js` | 0.90 | 0.80 | Wednesday, December 16, 2026, 20:51 UTC |
| 🔵 | `spirit/provider/script.js` | 0.70 | 0.70 | Wednesday, December 16, 2026, 20:50 UTC |
| 🔵 | `spirit/provider/proxy/script.js` | 0.80 | 0.70 | Wednesday, December 16, 2026, 20:49 UTC |
| 🔵 | `spirit/provider/plugin/anthropic/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 20:49 UTC |
| 🔵 | `spirit/provider/offer/server/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 20:48 UTC |
| 🔵 | `spirit/provider/offer/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 20:48 UTC |
| 🔵 | `spirit/provider/offer/client/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 20:47 UTC |
| 🔵 | `spirit/provider/client/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 20:47 UTC |
| 🔵 | `spirit/peer/server/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 20:46 UTC |
| 🔵 | `spirit/peer/script.js` | 0.80 | 0.70 | Wednesday, December 16, 2026, 20:46 UTC |
| 🔵 | `spirit/peer/relay/key/seal/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 20:45 UTC |
| 🔵 | `spirit/peer/relay/key/script.js` | 0.90 | 0.80 | Wednesday, December 16, 2026, 20:44 UTC |
| 🔵 | `spirit/peer/post/script.js` | 0.80 | 0.80 | Wednesday, December 16, 2026, 20:44 UTC |
| 🔵 | `spirit/peer/post/queue/script.js` | 0.90 | 0.90 | Wednesday, December 16, 2026, 20:43 UTC |
| 🔵 | `spirit/peer/packet/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 20:42 UTC |
| 🔵 | `spirit/peer/file/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 20:42 UTC |
| 🔵 | `spirit/peer/door/script.js` | 0.80 | 0.80 | Wednesday, December 16, 2026, 20:41 UTC |
| 🔵 | `spirit/peer/client/script.js` | 0.90 | 0.90 | Wednesday, December 16, 2026, 20:41 UTC |
| 🔵 | `spirit/peer/arrivals/script.js` | 0.90 | 0.90 | Wednesday, December 16, 2026, 20:40 UTC |
| 🔵 | `spirit/nodeStore/script.js` | 0.90 | 0.60 | Wednesday, December 16, 2026, 20:40 UTC |
| 🔵 | `spirit/nodeSettings/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 20:39 UTC |
| 🔵 | `spirit/nodeSearches/script.js` | 0.80 | 0.70 | Wednesday, December 16, 2026, 20:38 UTC |
| 🔵 | `spirit/nodeCard/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 20:38 UTC |
| 🔵 | `spirit/net/server/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 20:37 UTC |
| 🔵 | `spirit/net/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 20:37 UTC |
| 🔵 | `spirit/net/fence/script.js` | 0.80 | 0.80 | Wednesday, December 16, 2026, 20:36 UTC |
| 🔵 | `spirit/net/client/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 20:35 UTC |
| 🔵 | `spirit/job/server/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 20:34 UTC |
| 🔵 | `spirit/job/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 20:33 UTC |
| 🔵 | `spirit/job/processjob/script.js` | 0.80 | 0.70 | Wednesday, December 16, 2026, 20:32 UTC |
| 🔵 | `spirit/job/peerbranchsearch/script.js` | 0.80 | 0.80 | Wednesday, December 16, 2026, 20:32 UTC |
| 🔵 | `spirit/job/peerbranchsearch/client/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 20:32 UTC |
| 🔵 | `spirit/job/peerbranchsearch/cgi/script.js` | 0.80 | 0.80 | Wednesday, December 16, 2026, 20:31 UTC |
| 🔵 | `spirit/job/joinstepsjob/script.js` | 0.85 | 0.80 | Wednesday, December 16, 2026, 20:31 UTC |
| 🔵 | `spirit/job/client/script.js` | 0.85 | 0.70 | Wednesday, December 16, 2026, 20:22 UTC |
| 🔵 | `spirit/introSpector/script.js` | 0.70 | 0.80 | Wednesday, December 16, 2026, 20:22 UTC |
| 🔵 | `spirit/grant/server/script.js` | 0.50 | 0.50 | Wednesday, December 16, 2026, 20:21 UTC |
| 🔵 | `spirit/grant/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 20:21 UTC |
| 🔵 | `spirit/grant/client/script.js` | 0.60 | 0.70 | Wednesday, December 16, 2026, 20:20 UTC |
| 🔵 | `spirit/grant/auth/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 20:20 UTC |
| 🔵 | `spirit/git/push/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 20:19 UTC |
| 🔵 | `spirit/fs/server/script.js` | 0.90 | 0.80 | Wednesday, December 16, 2026, 20:18 UTC |
| 🔵 | `spirit/fs/script.js` | 0.90 | 0.70 | Wednesday, December 16, 2026, 20:18 UTC |
| 🔵 | `spirit/fs/node/script.js` | 1.00 | 0.60 | Wednesday, December 16, 2026, 20:17 UTC |
| 🔵 | `spirit/fs/filter/live/script.js` | 0.85 | 0.80 | Wednesday, December 16, 2026, 20:16 UTC |
| 🔵 | `spirit/fs/dataset/script.js` | 0.90 | 0.80 | Wednesday, December 16, 2026, 20:15 UTC |
| 🔵 | `spirit/fs/coreFiles/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 20:14 UTC |
| 🔵 | `spirit/fs/client/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 20:14 UTC |
| 🔵 | `spirit/eventEngine/script.js` | 0.85 | 0.80 | Wednesday, December 16, 2026, 20:13 UTC |
| 🔵 | `spirit/error/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 20:12 UTC |
| 🔵 | `spirit/element/workBench/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 20:12 UTC |
| 🔵 | `spirit/element/testicleWords/script.js` | 0.85 | 0.80 | Wednesday, December 16, 2026, 20:11 UTC |
| 🔵 | `spirit/element/testicleSetting/script.js` | 0.90 | 0.70 | Wednesday, December 16, 2026, 20:10 UTC |
| 🔵 | `spirit/element/table/row/script.js` | 0.90 | 0.60 | Wednesday, December 16, 2026, 20:10 UTC |
| 🔵 | `spirit/element/table/persona/row/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 20:08 UTC |
| 🔵 | `spirit/element/table/persona/list/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 20:08 UTC |
| 🔵 | `spirit/element/table/model/row/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 20:07 UTC |
| 🔵 | `spirit/element/table/model/list/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 20:07 UTC |
| 🔵 | `spirit/element/table/list/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 20:06 UTC |
| 🔵 | `spirit/element/tabContainer/script.js` | 0.90 | 0.70 | Wednesday, December 16, 2026, 20:06 UTC |
| 🔵 | `spirit/element/statusBox/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 20:05 UTC |
| 🔵 | `spirit/element/search/testicle/script.js` | 0.70 | 0.50 | Wednesday, December 16, 2026, 20:04 UTC |
| 🔵 | `spirit/element/search/testicle/row/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 20:04 UTC |
| 🔵 | `spirit/element/search/testicle/list/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 20:03 UTC |
| 🔵 | `spirit/element/search/testicle/detail/script.js` | 0.80 | 0.70 | Wednesday, December 16, 2026, 20:02 UTC |
| 🔵 | `spirit/element/search/suite/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 20:02 UTC |
| 🔵 | `spirit/element/search/suite/list/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 20:01 UTC |
| 🔵 | `spirit/element/search/script/script.js` | 0.70 | 0.50 | Wednesday, December 16, 2026, 20:00 UTC |
| 🔵 | `spirit/element/search/script/row/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 20:00 UTC |
| 🔵 | `spirit/element/search/script/detail/script.js` | 0.90 | 0.80 | Wednesday, December 16, 2026, 19:59 UTC |
| 🔵 | `spirit/element/search/provider/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 19:54 UTC |
| 🔵 | `spirit/element/search/provider/row/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 19:54 UTC |
| 🔵 | `spirit/element/search/provider/offer/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 19:53 UTC |
| 🔵 | `spirit/element/search/provider/offer/row/script.js` | 0.70 | 0.50 | Wednesday, December 16, 2026, 19:53 UTC |
| 🔵 | `spirit/element/search/provider/offer/list/script.js` | 0.65 | 0.60 | Wednesday, December 16, 2026, 19:52 UTC |
| 🔵 | `spirit/element/search/provider/offer/detail/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 19:52 UTC |
| 🔵 | `spirit/element/search/provider/list/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 19:51 UTC |
| 🔵 | `spirit/element/search/provider/detail/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 19:51 UTC |
| 🔵 | `spirit/element/search/job/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 19:50 UTC |
| 🔵 | `spirit/element/search/job/row/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 19:49 UTC |
| 🔵 | `spirit/element/search/job/list/script.js` | 0.80 | 0.50 | Wednesday, December 16, 2026, 19:49 UTC |
| 🔵 | `spirit/element/search/job/detail/script.js` | 0.80 | 0.80 | Wednesday, December 16, 2026, 19:48 UTC |
| 🔵 | `spirit/element/search/icon/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 19:48 UTC |
| 🔵 | `spirit/element/search/icon/row/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 19:47 UTC |
| 🔵 | `spirit/element/search/icon/list/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 19:47 UTC |
| 🔵 | `spirit/element/search/grant/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 19:46 UTC |
| 🔵 | `spirit/element/search/grant/row/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 19:46 UTC |
| 🔵 | `spirit/element/search/grant/list/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 19:45 UTC |
| 🔵 | `spirit/element/search/grant/grantsPanel/script.js` | 0.95 | 0.70 | Wednesday, December 16, 2026, 19:44 UTC |
| 🔵 | `spirit/element/search/grant/detail/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 19:37 UTC |
| 🔵 | `spirit/element/search/file/tile/script.js` | 0.90 | 0.60 | Wednesday, December 16, 2026, 19:36 UTC |
| 🔵 | `spirit/element/search/file/script.js` | 0.90 | 0.80 | Wednesday, December 16, 2026, 19:36 UTC |
| 🔵 | `spirit/element/search/file/row/script.js` | 0.70 | 0.50 | Wednesday, December 16, 2026, 19:36 UTC |
| 🔵 | `spirit/element/search/file/list/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 19:35 UTC |
| 🔵 | `spirit/element/search/file/detail/script.js` | 0.70 | 0.50 | Wednesday, December 16, 2026, 19:34 UTC |
| 🔵 | `spirit/element/search/contact/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 19:34 UTC |
| 🔵 | `spirit/element/search/contact/row/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 19:33 UTC |
| 🔵 | `spirit/element/search/contact/list/script.js` | 0.80 | 0.70 | Wednesday, December 16, 2026, 19:33 UTC |
| 🔵 | `spirit/element/search/contact/detail/script.js` | 1.00 | 0.90 | Wednesday, December 16, 2026, 19:32 UTC |
| 🔵 | `spirit/element/search/bundle/script.js` | 0.80 | 0.70 | Wednesday, December 16, 2026, 19:27 UTC |
| 🔵 | `spirit/element/search/bundle/row/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 19:26 UTC |
| 🔵 | `spirit/element/search/bundle/list/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 19:26 UTC |
| 🔵 | `spirit/element/search/bundle/entry/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 19:25 UTC |
| 🔵 | `spirit/element/search/bundle/entry/row/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 19:24 UTC |
| 🔵 | `spirit/element/search/bundle/entry/list/script.js` | 0.70 | 0.50 | Wednesday, December 16, 2026, 19:24 UTC |
| 🔵 | `spirit/element/search/bundle/detail/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 19:23 UTC |
| 🔵 | `spirit/element/search/branch/verb/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 19:23 UTC |
| 🔵 | `spirit/element/search/branch/selector/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 19:22 UTC |
| 🔵 | `spirit/element/search/branch/script.js` | 0.80 | 0.80 | Wednesday, December 16, 2026, 19:22 UTC |
| 🔵 | `spirit/element/search/branch/row/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 19:21 UTC |
| 🔵 | `spirit/element/search/branch/list/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 19:21 UTC |
| 🔵 | `spirit/element/search/branch/detail/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 19:20 UTC |
| 🔵 | `spirit/element/search/app/tile/script.js` | 0.80 | 0.70 | Wednesday, December 16, 2026, 19:19 UTC |
| 🔵 | `spirit/element/search/app/serverDEBUG/script.js` | 0.90 | 0.60 | Wednesday, December 16, 2026, 19:19 UTC |
| 🔵 | `spirit/element/search/app/script.js` | 0.90 | 0.70 | Wednesday, December 16, 2026, 19:18 UTC |
| 🔵 | `spirit/element/search/app/rowFormToggle/script.js` | 0.80 | 0.50 | Wednesday, December 16, 2026, 19:17 UTC |
| 🔵 | `spirit/element/search/app/rowFormAppActive/script.js` | 0.80 | 0.70 | Wednesday, December 16, 2026, 19:17 UTC |
| 🔵 | `spirit/element/search/app/row/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 19:16 UTC |
| 🔵 | `spirit/element/search/app/detail/script.js` | 0.90 | 0.70 | Wednesday, December 16, 2026, 19:15 UTC |
| 🔵 | `spirit/element/search/app/changeAppLabel/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 19:15 UTC |
| 🔵 | `spirit/element/search/app/changeAppIcon/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 19:14 UTC |
| 🔵 | `spirit/element/script.js` | 1.00 | 0.90 | Wednesday, December 16, 2026, 19:13 UTC |
| 🔵 | `spirit/element/rowForm/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 19:09 UTC |
| 🔵 | `spirit/element/row/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 19:09 UTC |
| 🔵 | `spirit/element/rotateKey/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 19:08 UTC |
| 🔵 | `spirit/element/providerMark/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 19:08 UTC |
| 🔵 | `spirit/element/progressBar/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 19:07 UTC |
| 🔵 | `spirit/element/probabilitySlider/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 19:07 UTC |
| 🔵 | `spirit/element/panel/script.js` | 0.80 | 0.70 | Wednesday, December 16, 2026, 19:06 UTC |
| 🔵 | `spirit/element/nodeInfo/script.js` | 0.90 | 0.60 | Wednesday, December 16, 2026, 19:05 UTC |
| 🔵 | `spirit/element/monitor/value/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 19:04 UTC |
| 🔵 | `spirit/element/monitor/task/script.js` | 0.80 | 0.70 | Wednesday, December 16, 2026, 19:03 UTC |
| 🔵 | `spirit/element/monitor/job/uptime/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 19:03 UTC |
| 🔵 | `spirit/element/monitor/job/script.js` | 0.80 | 0.50 | Wednesday, December 16, 2026, 19:02 UTC |
| 🔵 | `spirit/element/monitor/job/running/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 19:02 UTC |
| 🔵 | `spirit/element/monitor/job/memory/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 19:01 UTC |
| 🔵 | `spirit/element/monitor/job/delay/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 19:01 UTC |
| 🔵 | `spirit/element/monitor/job/cpu/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 19:00 UTC |
| 🔵 | `spirit/element/monitor/job/connections/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 19:00 UTC |
| 🔵 | `spirit/element/mdViewer/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 18:59 UTC |
| 🔵 | `spirit/element/joinSteps/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 18:59 UTC |
| 🔵 | `spirit/element/joinList/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 18:58 UTC |
| 🔵 | `spirit/element/joinForm/script.js` | 0.80 | 0.70 | Wednesday, December 16, 2026, 18:58 UTC |
| 🔵 | `spirit/element/inviteForm/script.js` | 0.70 | 0.50 | Wednesday, December 16, 2026, 18:57 UTC |
| 🔵 | `spirit/element/icon/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 18:56 UTC |
| 🔵 | `spirit/element/fstat/script.js` | 0.80 | 0.50 | Wednesday, December 16, 2026, 18:55 UTC |
| 🔵 | `spirit/element/fieldInput/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 18:55 UTC |
| 🔵 | `spirit/element/faceForm/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 18:54 UTC |
| 🔵 | `spirit/element/cognitiveTab/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 18:54 UTC |
| 🔵 | `spirit/element/cognitiveJobEditor/script.js` | 0.90 | 0.60 | Wednesday, December 16, 2026, 18:53 UTC |
| 🔵 | `spirit/element/codeMirror.js` | 1.00 | 0.90 | Wednesday, December 16, 2026, 18:52 UTC |
| 🔵 | `spirit/element/chatPane/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 18:51 UTC |
| 🔵 | `spirit/element/changeMyLabel/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 18:51 UTC |
| 🔵 | `spirit/element/changeMyDescription/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 18:50 UTC |
| 🔵 | `spirit/element/busyButton/script.js` | 0.70 | 0.50 | Wednesday, December 16, 2026, 18:50 UTC |
| 🔵 | `spirit/element/bundleEditor/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 18:49 UTC |
| 🔵 | `spirit/element/armingButton/script.js` | 0.85 | 0.60 | Wednesday, December 16, 2026, 18:48 UTC |
| 🔵 | `spirit/element/appInstaller/script.js` | 0.80 | 0.80 | Wednesday, December 16, 2026, 18:48 UTC |
| 🔵 | `spirit/contact/server/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 18:47 UTC |
| 🔵 | `spirit/contact/script.js` | 0.90 | 0.70 | Wednesday, December 16, 2026, 18:47 UTC |
| 🔵 | `spirit/contact/ownerBadge/script.js` | 0.80 | 0.80 | Wednesday, December 16, 2026, 18:46 UTC |
| 🔵 | `spirit/contact/nodePresence/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 18:45 UTC |
| 🔵 | `spirit/contact/hub/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 18:45 UTC |
| 🔵 | `spirit/contact/faceHome/script.js` | 0.90 | 0.80 | Wednesday, December 16, 2026, 18:44 UTC |
| 🔵 | `spirit/contact/engine/script.js` | 0.90 | 0.90 | Wednesday, December 16, 2026, 18:43 UTC |
| 🔵 | `spirit/contact/client/script.js` | 0.90 | 0.80 | Wednesday, December 16, 2026, 18:42 UTC |
| 🔵 | `spirit/console/script.js` | 0.80 | 0.70 | Wednesday, December 16, 2026, 18:42 UTC |
| 🔵 | `spirit/console/loop/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 18:41 UTC |
| 🔵 | `spirit/bundle/server/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 18:39 UTC |
| 🔵 | `spirit/bundle/script.js` | 0.70 | 0.80 | Wednesday, December 16, 2026, 18:39 UTC |
| 🔵 | `spirit/bundle/entry/server/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 18:38 UTC |
| 🔵 | `spirit/bundle/entry/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 18:38 UTC |
| 🔵 | `spirit/bundle/entry/client/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 18:37 UTC |
| 🔵 | `spirit/bundle/client/script.js` | 0.95 | 0.90 | Wednesday, December 16, 2026, 18:37 UTC |
| 🔵 | `spirit/app/text/element/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 18:36 UTC |
| 🔵 | `spirit/app/testicle/titleRename/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 18:35 UTC |
| 🔵 | `spirit/app/testicle/suite/script.js` | 0.90 | 0.70 | Wednesday, December 16, 2026, 18:33 UTC |
| 🔵 | `spirit/app/testicle/server/script.js` | 0.90 | 0.70 | Wednesday, December 16, 2026, 18:33 UTC |
| 🔵 | `spirit/app/testicle/scriptJsonClear/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 18:32 UTC |
| 🔵 | `spirit/app/testicle/script/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 18:32 UTC |
| 🔵 | `spirit/app/testicle/script.js` | 0.90 | 0.80 | Wednesday, December 16, 2026, 18:31 UTC |
| 🔵 | `spirit/app/testicle/runLimit/script.js` | 0.50 | 0.50 | Wednesday, December 16, 2026, 18:31 UTC |
| 🔵 | `spirit/app/testicle/runAllResults/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 18:30 UTC |
| 🔵 | `spirit/app/testicle/job/classify/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 18:24 UTC |
| 🔵 | `spirit/app/testicle/preferences/script.js` |  | 0.50 | Wednesday, December 16, 2026, 07:31 UTC |
| 🔵 | `spirit/app/testicle/job/run/script.js` |  | 0.53 | Wednesday, December 16, 2026, 07:29 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/times/script.js` |  | 0.63 | Wednesday, December 16, 2026, 07:29 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/scriptRecord/script.js` |  | 0.57 | Wednesday, December 16, 2026, 07:28 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/script.js` |  | 0.57 | Wednesday, December 16, 2026, 07:28 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/measure/script.js` |  | 0.70 | Wednesday, December 16, 2026, 07:27 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/client/script.js` |  | 0.50 | Wednesday, December 16, 2026, 07:27 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/agentReadme/script.js` |  | 0.70 | Wednesday, December 16, 2026, 07:25 UTC |
| 🔵 | `spirit/app/testicle/job/analyze/script.js` |  | 0.53 | Wednesday, December 16, 2026, 07:24 UTC |
| 🔵 | `spirit/app/testicle/exposed/script.js` |  | 0.57 | Wednesday, December 16, 2026, 07:23 UTC |
| 🔵 | `spirit/app/testicle/dependency/script.js` |  | 0.50 | Wednesday, December 16, 2026, 07:13 UTC |
| 🔵 | `spirit/app/testicle/cognitive/job/gaps/script.js` |  | 0.57 | Wednesday, December 16, 2026, 07:13 UTC |
| 🔵 | `spirit/app/testicle/cognitive/job/gaps/judgedHash/script.js` |  | 0.57 | Wednesday, December 16, 2026, 07:12 UTC |
| 🔵 | `spirit/app/testicle/cognitive/job/gaps/element/script.js` |  | 0.63 | Wednesday, December 16, 2026, 07:12 UTC |
| 🔵 | `spirit/app/testicle/cognitive/job/gaps/client/script.js` |  | 0.50 | Wednesday, December 16, 2026, 07:11 UTC |
| 🔵 | `spirit/app/testicle/cognitive/job/gaps/cgi/script.js` |  | 0.63 | Wednesday, December 16, 2026, 07:11 UTC |
| 🔵 | `spirit/app/starter/element/script.js` |  | 0.50 | Wednesday, December 16, 2026, 07:09 UTC |
| 🔵 | `spirit/app/server/script.js` |  | 0.63 | Wednesday, December 16, 2026, 07:09 UTC |
| 🔵 | `spirit/app/script.js` |  | 0.60 | Wednesday, December 16, 2026, 07:08 UTC |
| 🔵 | `spirit/app/pushorigin/script.js` |  | 0.57 | Wednesday, December 16, 2026, 07:08 UTC |
| 🔵 | `spirit/app/pushorigin/engine/script.js` |  | 0.50 | Wednesday, December 16, 2026, 07:07 UTC |
| 🔵 | `spirit/app/pushorigin/client/script.js` |  | 0.47 | Wednesday, December 16, 2026, 07:07 UTC |
| 🔵 | `spirit/app/pushorigin/cgi/script.js` | 0.90 | 0.80 | Wednesday, December 16, 2026, 07:06 UTC |
| 🔵 | `spirit/app/manager/script.js` | 0.90 | 0.70 | Wednesday, December 16, 2026, 07:06 UTC |
| 🔵 | `spirit/app/icons/element/script.js` |  | 0.50 | Wednesday, December 16, 2026, 07:05 UTC |
| 🔵 | `spirit/app/contact/element/script.js` |  | 0.77 | Wednesday, December 16, 2026, 07:05 UTC |
| 🔵 | `spirit/app/pullorigin/script.js` | 0.70 | 0.60 | Tuesday, December 15, 2026, 09:04 UTC |
| 🔵 | `spirit/app/pullorigin/engine/script.js` | 0.70 | 0.60 | Tuesday, December 15, 2026, 09:03 UTC |
| 🔵 | `spirit/app/pullorigin/client/script.js` | 0.60 | 0.60 | Tuesday, December 15, 2026, 09:03 UTC |
| 🔵 | `spirit/app/pullorigin/cgi/script.js` | 0.60 | 0.60 | Tuesday, December 15, 2026, 09:02 UTC |
| 🔵 | `spirit/app/provider/element/script.js` | 0.60 | 0.60 | Tuesday, December 15, 2026, 09:00 UTC |
| 🔵 | `spirit/app/monitor/element/script.js` | 0.60 | 0.50 | Tuesday, December 15, 2026, 08:59 UTC |
| 🔵 | `spirit/app/media/element/script.js` | 0.80 | 0.80 | Tuesday, December 15, 2026, 08:59 UTC |
| 🔵 | `spirit/app/join/element/script.js` |  | 0.57 | Tuesday, December 15, 2026, 08:58 UTC |
| 🔵 | `spirit/app/job/element/script.js` |  | 0.57 | Tuesday, December 15, 2026, 08:57 UTC |
| 🔵 | `spirit/app/introspector/element/script.js` |  | 0.50 | Tuesday, December 15, 2026, 08:56 UTC |
| 🔵 | `spirit/app/info/element/script.js` |  | 0.50 | Tuesday, December 15, 2026, 08:56 UTC |
| 🔵 | `spirit/app/icons/script.js` |  | 0.53 | Tuesday, December 15, 2026, 08:55 UTC |
| 🔵 | `spirit/app/icons/engine/script.js` |  | 0.50 | Tuesday, December 15, 2026, 08:55 UTC |
| 🔵 | `spirit/app/icons/client/script.js` |  | 0.57 | Tuesday, December 15, 2026, 08:54 UTC |
| 🔵 | `spirit/app/icons/cgi/script.js` |  | 0.70 | Tuesday, December 15, 2026, 08:53 UTC |
| 🔵 | `spirit/app/grants/element/script.js` |  | 0.47 | Tuesday, December 15, 2026, 08:53 UTC |
| 🔵 | `spirit/app/file/element/script.js` |  | 0.53 | Tuesday, December 15, 2026, 08:52 UTC |
| 🔵 | `spirit/app/desk/type/string/wordSelect/script.js` |  | 0.63 | Tuesday, December 15, 2026, 08:51 UTC |
| 🔵 | `spirit/app/desk/type/string/word/script.js` |  | 0.63 | Tuesday, December 15, 2026, 08:51 UTC |
| 🔵 | `spirit/app/desk/type/string/statusTone/script.js` |  | 0.70 | Tuesday, December 15, 2026, 08:51 UTC |
| 🔵 | `spirit/app/desk/type/string/replyMode/script.js` |  | 0.67 | Tuesday, December 15, 2026, 08:51 UTC |
| 🔵 | `spirit/app/desk/type/string/paragraphSelect/script.js` |  | 0.70 | Tuesday, December 15, 2026, 08:50 UTC |
| 🔵 | `spirit/app/desk/type/string/paragraph/script.js` |  | 0.63 | Tuesday, December 15, 2026, 08:50 UTC |
| 🔵 | `spirit/app/desk/type/string/deskIdSelect/script.js` |  | 0.67 | Tuesday, December 15, 2026, 08:50 UTC |
| 🔵 | `spirit/app/desk/type/string/deskId/script.js` |  | 0.70 | Tuesday, December 15, 2026, 08:40 UTC |
| 🔵 | `spirit/app/desk/type/string/checkState/script.js` |  | 0.53 | Tuesday, December 15, 2026, 08:39 UTC |
| 🔵 | `spirit/app/desk/type/string/checkKind/script.js` |  | 0.72 | Tuesday, December 15, 2026, 08:39 UTC |
| 🔵 | `spirit/app/desk/type/string/chatScope/script.js` |  | 0.73 | Tuesday, December 15, 2026, 08:39 UTC |
| 🔵 | `spirit/app/desk/type/string/box/script.js` |  | 0.67 | Tuesday, December 15, 2026, 08:38 UTC |
| 🔵 | `spirit/app/desk/server/script.js` |  | 0.50 | Tuesday, December 15, 2026, 08:38 UTC |
| 🔵 | `spirit/app/desk/script.js` |  | 0.57 | Tuesday, December 15, 2026, 08:38 UTC |
| 🔵 | `spirit/app/desk/engine/script.js` |  | 0.70 | Tuesday, December 15, 2026, 08:37 UTC |
| 🔵 | `spirit/app/desk/element/script.js` |  | 0.63 | Tuesday, December 15, 2026, 08:36 UTC |
| 🔵 | `spirit/app/desk/element/deskDetails/script.js` |  | 0.57 | Tuesday, December 15, 2026, 08:36 UTC |
| 🔵 | `spirit/app/desk/element/desk/script.js` |  | 0.53 | Tuesday, December 15, 2026, 08:36 UTC |
| 🔵 | `spirit/app/desk/element/appHeader/script.js` |  | 0.67 | Tuesday, December 15, 2026, 08:35 UTC |
| 🔵 | `spirit/app/desk/client/script.js` |  | 0.53 | Tuesday, December 15, 2026, 08:35 UTC |
| 🔵 | `spirit/app/desk/client/cacheRules/script.js` |  | 0.63 | Tuesday, December 15, 2026, 08:34 UTC |
| 🔵 | `spirit/app/cognitivejob/element/script.js` |  | 0.77 | Tuesday, December 15, 2026, 08:33 UTC |
| 🔵 | `spirit/app/client/script.js` |  | 0.47 | Tuesday, December 15, 2026, 08:33 UTC |
| 🔵 | `spirit/app/chat/type/string/chatWho/script.js` |  | 0.67 | Tuesday, December 15, 2026, 08:32 UTC |
| 🔵 | `spirit/app/chat/type/object/lineRef/script.js` |  | 0.58 | Tuesday, December 15, 2026, 08:32 UTC |
| 🔵 | `spirit/app/chat/server/script.js` |  | 0.60 | Tuesday, December 15, 2026, 08:32 UTC |
| 🔵 | `spirit/app/chat/script.js` |  | 0.53 | Tuesday, December 15, 2026, 08:31 UTC |
| 🔵 | `spirit/app/chat/engine/script.js` |  | 0.67 | Tuesday, December 15, 2026, 08:31 UTC |
| 🔵 | `spirit/app/chat/element/script.js` |  | 0.57 | Tuesday, December 15, 2026, 08:30 UTC |
| 🔵 | `spirit/app/chat/element/contactLabel/script.js` |  | 0.47 | Tuesday, December 15, 2026, 08:30 UTC |
| 🔵 | `spirit/app/chat/client/script.js` |  | 0.50 | Tuesday, December 15, 2026, 08:29 UTC |
| 🔵 | `spirit/app/agent/server/script.js` |  | 0.57 | Tuesday, December 15, 2026, 08:29 UTC |
| 🔵 | `spirit/app/agent/script.js` |  | 0.63 | Tuesday, December 15, 2026, 08:28 UTC |
| 🔵 | `spirit/app/agent/row/script.js` |  | 0.53 | Tuesday, December 15, 2026, 08:27 UTC |
| 🔵 | `spirit/app/agent/persona/script.js` |  | 0.63 | Tuesday, December 15, 2026, 08:26 UTC |
| 🔵 | `spirit/app/agent/model/script.js` |  | 0.70 | Tuesday, December 15, 2026, 08:26 UTC |
| 🔵 | `spirit/app/agent/engine/script.js` |  | 0.73 | Tuesday, December 15, 2026, 08:25 UTC |
| 🔵 | `spirit/app/agent/element/script.js` |  | 0.57 | Tuesday, December 15, 2026, 08:24 UTC |
| 🔵 | `spirit/app/agent/client/script.js` |  | 0.83 | Tuesday, December 15, 2026, 08:24 UTC |
| 🔵 | `spirit/app/agent/answer/script.js` |  | 0.60 | Tuesday, December 15, 2026, 08:23 UTC |
| 🔵 | `spirit/api/openaichat/server/script.js` |  | 0.67 | Tuesday, December 15, 2026, 08:22 UTC |
| 🔵 | `spirit/api/openaichat/script.js` |  | 0.60 | Tuesday, December 15, 2026, 08:22 UTC |
| 🔵 | `spirit/api/openaichat/proxy/script.js` |  | 0.67 | Tuesday, December 15, 2026, 08:21 UTC |
| 🔵 | `spirit/api/openaichat/client/script.js` |  | 0.67 | Tuesday, December 15, 2026, 08:21 UTC |

## Red

Every other red, one row each, the most severe first. The ones in the table above are not listed again.

| | File | Severity | Red | Checked |
|---|---|---|---|---|
| ❌ | `spirit/app/desk/type/string/deskId/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/desk/type/string/deskIdSelect/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/desk/type/string/paragraph/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/desk/type/string/paragraphSelect/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/desk/type/string/replyMode/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/desk/type/string/statusTone/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/desk/type/string/word/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/desk/type/string/wordSelect/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/icons/client/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/icons/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/info/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/introspector/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/job/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/join/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/monitor/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/provider/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/starter/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/testicle/client/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/client/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/testicle/dependency/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/testicle/exposed/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/client/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:01 UTC |
| ❌ | `spirit/app/testicle/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Wednesday, December 16, 2026, 01:02 UTC |
| ❌ | `spirit/app/testicle/scriptJsonClear/script.js` | 0.80 | `spirit/app/testicle/scriptJsonClear/test/script.js` a file it cannot clear is told to fail with its path and the error, is not in the answer, and the others are still cleared | Thursday, December 17, 2026, 05:39 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.80 | `spirit/contact/server/test/script.js` faceable on, for a relay this node holds no seat on, is refused 403 no-seat | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.80 | `spirit/contact/server/test/script.js` faceable on, for a row that is no relay, is refused 403 not-a-relay | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.80 | `spirit/contact/server/test/script.js` forget of this node's own key is refused 400 | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/element/mdViewer/script.js` | 0.80 | `spirit/element/mdViewer/test/script.js` it takes all the room its container gives, however short its text: in a row container its box reaches the bottom and the right e | Thursday, December 17, 2026, 06:27 UTC |
| ❌ | `spirit/nodeStore/script.js` | 0.80 | `spirit/nodeStore/test/script.js` no tracked file names the old contact table as a table: no SQL on it, no index of it, no store.seen | Thursday, December 17, 2026, 05:41 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` a member whose name holds a digit is allowed (Andy: "a function is allowed digits"): the script with base64 has that test verifi | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` a script in a folder whose name holds a digit gets a test of its own, "no folder of its path is named with a digit", at severity | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` a script in folders with no digit has that test verified, whatever the case of its members | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` a script that is never loaded (one under a test folder) is handed by exposed.set with an empty list, so its row is there | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` a script that loads on the node and in a page has both loads' dependencies filed, joined: the helper it requires on the node and | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` a script that loads on the node and in a page has both loads' exposed names filed, joined, each once | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` a script whose names exist only once it is loaded (built by code, written nowhere in its text) has them handed by exposed.set fr | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` a server script that gives appServer.serve the verbs item.get and model.add has them handed by exposed.set as the exact spirit p | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` exposed.set is told the script as it was loaded: its name, the hash the node named for that file, and its size in bytes | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` testicle's scriptJson switch off: the node script classified again leaves its test/<name>.json as it was and has exposed.set tol | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` testicle's scriptJson switch on makes no difference to the classifier: the node script classified again leaves its test/<name>.j | Thursday, December 17, 2026, 15:51 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` the node script is reported classifyable and told node-only | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` the node script's members, cpus and pid, are handed to testicle by exposed.set as exact spirit paths: spirit.zzclassify.nodeside | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` the page script is handed to testicle by exposed.set with the names its page load answered, as exact spirit paths: spirit.zzclas | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` the page script is reported classifyable and told browser-only | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` the page script, which fails to load on the node, has the scripts its page load fetched filed as its dependencies: its helper is | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` the script that fails to load is reported not classifyable and told no class | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/app/agent/engine/script.js` | 0.70 | `spirit/testicle/run/node/script.js` loaded in a node, it adds nothing to the global object or to process but spirit | Wednesday, December 16, 2026, 23:54 UTC |
| ❌ | `spirit/app/agent/engine/script.js` | 0.70 | `spirit/testicle/run/node/script.js` the node its runner hands it, with the apps of the scripts on, is the tree to require the scripts in | Wednesday, December 16, 2026, 23:54 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.70 | `spirit/app/agent/test/script.js` a persona added with no temperature holds -1, and get answers it | Thursday, December 17, 2026, 15:35 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.70 | `spirit/app/agent/test/script.js` a persona keeps the temperature it is added with and set to, 0 and -1 included, and get and search answer it | Thursday, December 17, 2026, 15:35 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.70 | `spirit/app/agent/test/script.js` no file names spirit/app/agent/api/ | Thursday, December 17, 2026, 15:35 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.70 | `spirit/app/agent/test/script.js` the agent answers no provider verb any more | Thursday, December 17, 2026, 15:35 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.70 | `spirit/app/agent/server/test/script.js` after the restart, the agent's tile opens the app | Thursday, December 17, 2026, 15:30 UTC |
| ❌ | `spirit/app/desk/engine/script.js` | 0.70 | `spirit/testicle/run/node/script.js` loaded in a node, it adds nothing to the global object or to process but spirit | Wednesday, December 16, 2026, 23:54 UTC |
| ❌ | `spirit/app/desk/engine/script.js` | 0.70 | `spirit/testicle/run/node/script.js` on the node, the script loads, answers at once and stands at spirit.<path minus spirit> | Wednesday, December 16, 2026, 23:54 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.70 | `spirit/app/grants/element/test/script.js` a server's bundle is planted in the node's database | Thursday, December 17, 2026, 15:32 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.70 | `spirit/app/grants/element/test/script.js` three bundles of the node's are added | Thursday, December 17, 2026, 15:32 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.70 | `spirit/testicle/run/node/script.js` loaded in a node, it adds nothing to the global object or to process but spirit | Wednesday, December 16, 2026, 23:54 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.70 | `spirit/testicle/run/node/script.js` on the node, the script loads, answers at once and stands at spirit.<path minus spirit> | Wednesday, December 16, 2026, 23:54 UTC |
| ❌ | `spirit/app/pushorigin/cgi/script.js` | 0.70 | `spirit/testicle/run/node/script.js` loaded in a node, it adds nothing to the global object or to process but spirit | Wednesday, December 16, 2026, 23:54 UTC |
| ❌ | `spirit/app/pushorigin/cgi/script.js` | 0.70 | `spirit/testicle/run/node/script.js` on the node, loading it leaves nothing new in run:// beside spirit/ | Wednesday, December 16, 2026, 23:54 UTC |
| ❌ | `spirit/app/pushorigin/cgi/script.js` | 0.70 | `spirit/testicle/run/node/script.js` on the node, the script loads, answers at once and stands at spirit.<path minus spirit> | Wednesday, December 16, 2026, 23:54 UTC |
| ❌ | `spirit/app/pushorigin/engine/script.js` | 0.70 | `spirit/app/pushorigin/engine/test/script.js` a clone is made with one commit its bare origin does not hold | Wednesday, December 16, 2026, 14:06 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/judgedHash/script.js` | 0.70 | `spirit/testicle/run/none/script.js` node reads it as a script: node --check passes | Thursday, December 17, 2026, 00:25 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/testicle/run/none/script.js` node reads it as a script: node --check passes | Wednesday, December 16, 2026, 23:48 UTC |
| ❌ | `spirit/app/testicle/job/analyze/script.js` | 0.70 | `spirit/testicle/run/node/script.js` loaded in a node, it adds nothing to the global object or to process but spirit | Wednesday, December 16, 2026, 23:54 UTC |
| ❌ | `spirit/app/testicle/job/analyze/script.js` | 0.70 | `spirit/testicle/run/node/script.js` on the node, the script loads, answers at once and stands at spirit.<path minus spirit> | Wednesday, December 16, 2026, 23:54 UTC |
| ❌ | `spirit/app/testicle/job/analyze/script.js` | 0.70 | `spirit/testicle/run/none/script.js` node reads it as a script: node --check passes | Thursday, December 17, 2026, 00:26 UTC |
| ❌ | `spirit/app/testicle/job/classify/script.js` | 0.70 | `spirit/testicle/run/none/script.js` node reads it as a script: node --check passes | Thursday, December 17, 2026, 01:09 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.70 | `spirit/app/testicle/job/publishdata/measure/test/script.js` measure starts with a lab node at rest | Thursday, December 17, 2026, 16:08 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.70 | `spirit/app/testicle/job/publishdata/measure/test/script.js` round 1 of 7 is measured | Thursday, December 17, 2026, 16:09 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.70 | `spirit/app/testicle/job/publishdata/measure/test/script.js` round 2 of 7 is measured | Thursday, December 17, 2026, 16:10 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.70 | `spirit/app/testicle/job/publishdata/measure/test/script.js` round 3 of 7 is measured | Thursday, December 17, 2026, 16:11 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.70 | `spirit/app/testicle/job/publishdata/measure/test/script.js` round 4 of 7 is measured | Thursday, December 17, 2026, 16:12 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.70 | `spirit/testicle/run/none/script.js` node reads it as a script: node --check passes | Thursday, December 17, 2026, 00:53 UTC |
| ❌ | `spirit/app/testicle/job/run/script.js` | 0.70 | `spirit/app/testicle/job/run/test/script.js` it leaves no temp folder behind | Thursday, December 17, 2026, 14:04 UTC |
| ❌ | `spirit/app/testicle/job/run/script.js` | 0.70 | `spirit/testicle/run/none/script.js` node reads it as a script: node --check passes | Thursday, December 17, 2026, 01:10 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.70 | `spirit/app/testicle/lab/test/script.js` a hand with every slot held waits, and is answered the slot a give frees | Thursday, December 17, 2026, 15:47 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.70 | `spirit/app/testicle/lab/test/script.js` a held slot has a node up: a port that answers, and give ends it | Thursday, December 17, 2026, 15:47 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.70 | `spirit/app/testicle/lab/test/script.js` each hand answers a slot of its own, and give frees it and empties its folder | Thursday, December 17, 2026, 15:47 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.70 | `spirit/app/testicle/lab/test/script.js` reap takes back the slot of a holder whose process has ended, and leaves a living holder its slot | Thursday, December 17, 2026, 15:47 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.70 | `spirit/app/testicle/lab/test/script.js` restart keeps the folder and its files, starts a new process on a new port, and the old port is closed | Thursday, December 17, 2026, 15:48 UTC |
| ❌ | `spirit/app/testicle/script.js` | 0.70 | `spirit/testicle/run/node/script.js` every garbage call to its branch is refused by the sender and by the node with the same code and the same words | Wednesday, December 16, 2026, 07:40 UTC |
| ❌ | `spirit/app/testicle/server/script.js` | 0.70 | `spirit/testicle/run/node/script.js` loaded in a node, it adds nothing to the global object or to process but spirit | Wednesday, December 16, 2026, 23:54 UTC |
| ❌ | `spirit/app/testicle/server/script.js` | 0.70 | `spirit/testicle/run/node/script.js` on the node, loading it leaves nothing new in run:// beside spirit/ | Wednesday, December 16, 2026, 23:54 UTC |
| ❌ | `spirit/app/testicle/server/script.js` | 0.70 | `spirit/testicle/run/node/script.js` on the node, the script loads, answers at once and stands at spirit.<path minus spirit> | Wednesday, December 16, 2026, 23:54 UTC |
| ❌ | `spirit/app/testicle/server/script.js` | 0.70 | `spirit/testicle/run/none/script.js` node reads it as a script: node --check passes | Thursday, December 17, 2026, 01:11 UTC |
| ❌ | `spirit/app/testicle/suite/script.js` | 0.70 | `spirit/testicle/run/none/script.js` node reads it as a script: node --check passes | Thursday, December 17, 2026, 01:11 UTC |
| ❌ | `spirit/bundle/entry/server/script.js` | 0.70 | `spirit/bundle/entry/server/test/script.js` adding a wider entry takes out the narrower ones it covers | Thursday, December 17, 2026, 06:20 UTC |
| ❌ | `spirit/client/script.js` | 0.70 | `spirit/client/test/script.js` no file in the repo names a replaced way, neither running uncached nor the two-level desk branches | Thursday, December 17, 2026, 15:31 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.70 | `spirit/contact/faceHome/test/script.js` the node says its key | Thursday, December 17, 2026, 15:43 UTC |
| ❌ | `spirit/contact/script.js` | 0.70 | `spirit/contact/test/script.js` the one server, spirit/server/script.js, mounts the contact branch it finds in the fs cache as spirit.contact | Thursday, December 17, 2026, 15:31 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.70 | `spirit/contact/server/test/script.js` a scratch relay and a scratch node come up, the node's own key read from its card | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/grant/server/script.js` | 0.70 | `spirit/grant/server/test/script.js` add of spirit.fs, or a verb of it, grants it as any path | Thursday, December 17, 2026, 06:20 UTC |
| ❌ | `spirit/job/server/script.js` | 0.70 | `spirit/job/server/test/script.js` each job search lists is labelled with its id and its status, as get answers them | Thursday, December 17, 2026, 06:20 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.70 | `spirit/peer/server/test/script.js` a scratch node comes up, its own key read from its card and its relays from its contact search | Thursday, December 17, 2026, 15:41 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.70 | `spirit/peer/server/test/script.js` two scratch nodes come up seated on one scratch relay, A its owner and B a member by A's invite | Thursday, December 17, 2026, 15:42 UTC |
| ❌ | `spirit/relay/script.js` | 0.70 | `spirit/relay/test/script.js` a scratch node comes up | Thursday, December 17, 2026, 15:37 UTC |
| ❌ | `spirit/testicle/headLessChrome/script.js` | 0.70 | `spirit/testicle/headLessChrome/test/script.js` a node and a Chrome are ready to hand on | Thursday, December 17, 2026, 15:53 UTC |
| ❌ | `spirit/testicle/headLessChrome/script.js` | 0.70 | `spirit/testicle/headLessChrome/test/script.js` asked from inside a lab node's tree, scratchNode hands out another node in line with it: its new file there, its removed gone | Thursday, December 17, 2026, 15:54 UTC |
| ❌ | `spirit/testicle/headLessChrome/script.js` | 0.70 | `spirit/testicle/headLessChrome/test/script.js` no lab node is left locked once its holders ended | Thursday, December 17, 2026, 15:53 UTC |
| ❌ | `spirit/testicle/headLessChrome/script.js` | 0.70 | `spirit/testicle/headLessChrome/test/script.js` scratchNode hands out a lab node: its tree lies under the node folder of labNodes | Thursday, December 17, 2026, 15:52 UTC |
| ❌ | `spirit/testicle/labNodes/script.js` | 0.70 | `spirit/testicle/labNodes/test/script.js` handOutSync hands out a node of its pool under lab's nodes, locked by this process | Thursday, December 17, 2026, 12:36 UTC |
| ❌ | `spirit/testicle/run/node/script.js` | 0.70 | `spirit/testicle/run/node/script.js` some of the product scripts load on the node | Thursday, December 17, 2026, 14:49 UTC |
| ❌ | `spirit/testicle/run/node/script.js` | 0.70 | `spirit/testicle/run/node/script.js` the node its runner hands it, with the apps of the scripts on, is the tree to require the scripts in | Thursday, December 17, 2026, 14:49 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.70 | `spirit/testicle/run/none/script.js` every spirit.requireScript argument in product code is one path written out whole, never joined from pieces | Thursday, December 17, 2026, 14:47 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.70 | `spirit/testicle/run/none/script.js` every spirit.requireScript of a written path names a file that exists | Thursday, December 17, 2026, 14:48 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.70 | `spirit/testicle/run/none/script.js` no code skips node_modules by its own name: every walker reads fileSystem.js's VENDORED_FOLDERS | Thursday, December 17, 2026, 14:48 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.70 | `spirit/testicle/run/none/script.js` no tracked file of the repository names spirit/run/node_modules | Thursday, December 17, 2026, 14:48 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.70 | `spirit/testicle/run/none/script.js` none of them names the old run://test/, in code, comment or document | Thursday, December 17, 2026, 14:48 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.70 | `spirit/testicle/scriptClassify/test/script.js` a stand-in node and a lab tree holding the classifier and the planted scripts stand up | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/testicle/test/any/noFuckingGarbage/script.js` | 0.70 | `spirit/testicle/test/any/noFuckingGarbage/test/script.js` over the whole tree, with a script missing its own test, the check is red | Thursday, December 17, 2026, 15:39 UTC |
| ❌ | `spirit/testicle/test/any/oldNameRules/script.js` | 0.70 | `spirit/testicle/test/any/oldNameRules/test/script.js` a file naming spirit.type.string.commit with dots is red for the commit rule | Thursday, December 17, 2026, 15:33 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.70 | `spirit/testicle/test/app/browser/mountRules/test/script.js` the general test is run on six elements, the hang among them, and watched from outside | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.70 | `spirit/testicle/test/browser/pageRules/test/script.js` its loadMount loads a script alone on the mount page, counts only that load's errors, and takes its watch script off the page af | Thursday, December 17, 2026, 11:01 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.70 | `spirit/testicle/test/browser/pageRules/test/script.js` the general test runs on six elements with the hung script among them, watched from outside | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.60 | `spirit/testicle/run/none/script.js` every verb file answers one defined type: its reply is the path of a spirit/type script that is there, never a list of fields | Wednesday, December 16, 2026, 23:48 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.60 | `spirit/testicle/run/none/script.js` every path a document names stands in the repository | Thursday, December 17, 2026, 14:47 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.60 | `spirit/testicle/scriptClassify/test/script.js` the classifier classifies a script as soon as its own load on the node is done, not after every handed script has loaded: handed | Thursday, December 17, 2026, 15:51 UTC |
| ❌ | `spirit/element/search/branch/script.js` | 0.50 | `spirit/testicle/run/browser/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Wednesday, December 16, 2026, 23:32 UTC |
| ❌ | `spirit/testicle/labNodes/script.js` | 0.50 | `spirit/testicle/labNodes/test/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Thursday, December 17, 2026, 12:36 UTC |
| ❌ | `spirit/testicle/run/browser/script.js` | 0.50 | `spirit/testicle/run/browser/test/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Thursday, December 17, 2026, 15:33 UTC |
| ❌ | `spirit/testicle/run/node/script.js` | 0.50 | `spirit/testicle/run/node/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Thursday, December 17, 2026, 14:49 UTC |
| ❌ | `spirit/testicle/run/node/script.js` | 0.50 | `spirit/testicle/run/node/test/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Thursday, December 17, 2026, 15:32 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.50 | `spirit/testicle/run/none/script.js` every hash field of a verb file, request or reply, is typed spirit.type.string.hex | Thursday, December 17, 2026, 14:47 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.50 | `spirit/testicle/run/none/script.js` no tracked file mentions backup, in any case, by path or by content (this rule's own three files and the third-party codeMirror  | Thursday, December 17, 2026, 14:48 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.50 | `spirit/testicle/run/none/script.js` no tracked file says family, in any case, by path or by content: CSS's font-family and node's address option apart (this rule's  | Thursday, December 17, 2026, 09:35 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.50 | `spirit/testicle/run/none/script.js` no tracked file says the old word for a branch, in any case, by path or by content: CSS's font property and node's address optio | Thursday, December 17, 2026, 14:48 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.50 | `spirit/testicle/run/none/test/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Thursday, December 17, 2026, 15:32 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.50 | `spirit/testicle/scriptClassify/test/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Thursday, December 17, 2026, 15:52 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` a field left after typing shows its old value again at once, the new one only when the node's data brings it | Thursday, December 17, 2026, 05:02 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field typed into reaches the node, saved when it is left or sent by the button beside it | Thursday, December 17, 2026, 05:02 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every pictograph it draws lies inside the icon element | Thursday, December 17, 2026, 05:24 UTC |
| ❌ | `spirit/app/chat/element/contactLabel/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field typed into reaches the node, saved when it is left or sent by the button beside it | Thursday, December 17, 2026, 03:18 UTC |
| ❌ | `spirit/app/desk/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` a field left after typing shows its old value again at once, the new one only when the node's data brings it | Thursday, December 17, 2026, 06:55 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Wednesday, December 16, 2026, 16:50 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/judgedHash/script.js` | 0.40 | `spirit/testicle/run/none/script.js` the intrinsic app has no element of its own but element.js, the rest standing in spirit/element/ | Thursday, December 17, 2026, 00:25 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/testicle/run/none/script.js` the intrinsic app has no element of its own but element.js, the rest standing in spirit/element/ | Wednesday, December 16, 2026, 23:48 UTC |
| ❌ | `spirit/app/testicle/job/analyze/script.js` | 0.40 | `spirit/testicle/run/none/script.js` the intrinsic app has no element of its own but element.js, the rest standing in spirit/element/ | Thursday, December 17, 2026, 00:26 UTC |
| ❌ | `spirit/app/testicle/job/classify/script.js` | 0.40 | `spirit/testicle/run/none/script.js` the intrinsic app has no element of its own but element.js, the rest standing in spirit/element/ | Thursday, December 17, 2026, 01:09 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.40 | `spirit/testicle/run/none/script.js` the intrinsic app has no element of its own but element.js, the rest standing in spirit/element/ | Thursday, December 17, 2026, 00:53 UTC |
| ❌ | `spirit/app/testicle/job/run/script.js` | 0.40 | `spirit/testicle/run/none/script.js` the intrinsic app has no element of its own but element.js, the rest standing in spirit/element/ | Thursday, December 17, 2026, 01:10 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.40 | `spirit/app/testicle/lab/test/script.js` a file whose path leaves the slot folder is refused bad-request and no slot stays held | Thursday, December 17, 2026, 15:47 UTC |
| ❌ | `spirit/app/testicle/server/script.js` | 0.40 | `spirit/testicle/run/none/script.js` the intrinsic app has no element of its own but element.js, the rest standing in spirit/element/ | Thursday, December 17, 2026, 01:11 UTC |
| ❌ | `spirit/app/testicle/suite/script.js` | 0.40 | `spirit/testicle/run/none/script.js` the intrinsic app has no element of its own but element.js, the rest standing in spirit/element/ | Thursday, December 17, 2026, 01:11 UTC |
| ❌ | `spirit/element/monitor/task/script.js` | 0.40 | `spirit/element/monitor/task/test/script.js` pressed, Cancel ends the job through job.cancel: the button goes, and a new Run is taken, not refused as already running | Thursday, December 17, 2026, 05:46 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Thursday, December 17, 2026, 15:24 UTC |
| ❌ | `spirit/testicle/headLessChrome/script.js` | 0.40 | `spirit/testicle/headLessChrome/test/script.js` a page a run opened in the shared Chrome is gone once that run closes it and exits at once | Thursday, December 17, 2026, 15:53 UTC |
| ❌ | `spirit/testicle/headLessChrome/script.js` | 0.40 | `spirit/testicle/headLessChrome/test/script.js` a page a run opened in the shared Chrome is gone once that run is killed | Thursday, December 17, 2026, 15:53 UTC |
| ❌ | `spirit/testicle/headLessChrome/script.js` | 0.40 | `spirit/testicle/headLessChrome/test/script.js` handed a node and a Chrome, scratchNode and providedPage start neither, and answer the handed ones with the tree and servers | Thursday, December 17, 2026, 15:53 UTC |
| ❌ | `spirit/testicle/headLessChrome/script.js` | 0.40 | `spirit/testicle/headLessChrome/test/script.js` it is up, with DEBUG on | Thursday, December 17, 2026, 15:52 UTC |
| ❌ | `spirit/testicle/headLessChrome/script.js` | 0.40 | `spirit/testicle/headLessChrome/test/script.js` its repo has no github remote, and the checkout's branch and HEAD are untouched | Thursday, December 17, 2026, 15:52 UTC |
| ❌ | `spirit/testicle/headLessChrome/script.js` | 0.40 | `spirit/testicle/headLessChrome/test/script.js` no copy of the tree is made for the lab node in the temp folder | Thursday, December 17, 2026, 15:52 UTC |
| ❌ | `spirit/testicle/labNodes/script.js` | 0.40 | `spirit/testicle/labNodes/test/script.js` a copy in a tree with no lab around it finds none, and hands out nothing | Thursday, December 17, 2026, 12:36 UTC |
| ❌ | `spirit/testicle/labNodes/script.js` | 0.40 | `spirit/testicle/labNodes/test/script.js` a handed sha is not taken once the checkout's commit has moved on: snapshot takes its own | Thursday, December 17, 2026, 12:36 UTC |
| ❌ | `spirit/testicle/labNodes/script.js` | 0.40 | `spirit/testicle/labNodes/test/script.js` a lab node holds the checkout's files as they stand: its commit, an edit not committed, a file never committed | Thursday, December 17, 2026, 12:36 UTC |
| ❌ | `spirit/testicle/labNodes/script.js` | 0.40 | `spirit/testicle/labNodes/test/script.js` headNow answers the checkout's commit, read from its git files | Thursday, December 17, 2026, 12:36 UTC |
| ❌ | `spirit/testicle/labNodes/script.js` | 0.40 | `spirit/testicle/labNodes/test/script.js` its copy in a lab node finds the lab that node belongs to | Thursday, December 17, 2026, 12:36 UTC |
| ❌ | `spirit/testicle/labNodes/script.js` | 0.40 | `spirit/testicle/labNodes/test/script.js` release frees the node: its lock is gone | Thursday, December 17, 2026, 12:36 UTC |
| ❌ | `spirit/testicle/labNodes/script.js` | 0.40 | `spirit/testicle/labNodes/test/script.js` snapshot takes the sha testicle handed it, with no scan of its own, while the checkout's commit is the one it was taken at | Thursday, December 17, 2026, 12:36 UTC |
| ❌ | `spirit/testicle/labNodes/script.js` | 0.40 | `spirit/testicle/labNodes/test/script.js` snapshotNow takes a snapshot now and answers its sha with the commit it was taken at | Thursday, December 17, 2026, 12:36 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Thursday, December 17, 2026, 14:48 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it holds the old word for a branch nowhere, in any case, in code, comments or documents | Thursday, December 17, 2026, 14:47 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` no code, test or document names shell/js | Thursday, December 17, 2026, 14:47 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` no tracked file names one of the six folders in mixed case, by path or by content | Thursday, December 17, 2026, 14:48 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` no tracked file names the deleted verifier, by path or by content | Thursday, December 17, 2026, 14:48 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.40 | `spirit/testicle/scriptClassify/test/script.js` nothing is reported for a script it was not handed | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.40 | `spirit/testicle/scriptClassify/test/script.js` the classifier handed three scripts runs to its end | Thursday, December 17, 2026, 15:50 UTC |
| ❌ | `spirit/testicle/test/any/oldNameRules/script.js` | 0.40 | `spirit/testicle/test/any/oldNameRules/test/script.js` a mixed-case folder in a planted repository is red for the names rule | Thursday, December 17, 2026, 15:33 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` after the run the provided node answers again, its environment.json as it was | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` every element after the hung script is judged, its results standing in testicle from this run | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` the first element's result stands in testicle while the run still goes | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` the hung script is judged red | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` the real tree holds no plant after the run: the planted path is not there | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` the run ends by itself, within four minutes | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` the whole run starts no Chrome: it takes the one provided | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` the whole run starts one node | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` a change written into a row of true or false fields alone redraws the element that draws it | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` after the run the provided node answers again, its environment.json as it was | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` an element that declares a const outside any function is judged red for polluting the window | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` an element that declares a var outside any function is judged red for polluting the window | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` every element after the hung script is judged, and its results stand in testicle from this run | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the first element's result stands in testicle while the run still goes | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the hung script is judged red | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the real tree holds no plant after the run: none of the planted paths is there | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the run ends by itself, within four minutes | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the same element with every name inside its one function is judged green | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the whole run starts no Chrome: it takes the one provided | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the whole run starts one node | Thursday, December 17, 2026, 15:34 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the persona row made before the restart is there | Thursday, December 17, 2026, 15:30 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` a call on its own machine has a median above 0, at most its worst | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` a card request through the relay has a median above 0, at most its worst | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` a node at rest is measured as a figure in MB, above 0 and below this machine's RAM | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` every lab node and relay it took is free again | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` every round carries its average flight in ms, above 0 | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` every round carries its average queue wait in ms, 0 or more | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` every round carries the relay's processor time per request in ms, above 0 | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` every round of both groups counts its refused posts, a whole number from 0 to its posts | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` every round of both groups has its slowest, fastest and average request in ms, slowest at least the average, the average at leas | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` every round's average request is its average wait plus its average flight, within 1 ms | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` group 1 has a round of one pair, one of two pairs and one of three pairs, all at once on the one relay | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` group 2 has rounds of 3, 4, 5 and 6 nodes, each node sending to every other | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` handed divisor 12, every sender sends 60 requests: 60 to its one peer in group 1, 30, 20, 15 and 12 to each peer in group 2, a r | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` its answer holds no raw numbers: no list of the iterations | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` measure answers, run on lab nodes and a lab relay | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` round 5 of 7 is measured | Thursday, December 17, 2026, 16:13 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` sealing and signing take a share above 0, below the request it is a share of | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` the relay at rest is measured as a figure in bytes, above 0 | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` the run handed divisor 12 says so in its rounds | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` the say it was handed heard its steps | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` then two lab nodes stand on a lab relay | Thursday, December 17, 2026, 16:08 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/measure/test/script.js` what a member costs is measured, on a lab relay of its own | Thursday, December 17, 2026, 14:40 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` accept adds a key with a row to the contacts, kept and unblocked | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` accept of this node's own key is refused 400 | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` add of a url whose relay gives no card is refused 502 | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` add puts the scratch relay on the list by its url once its card answers, a contactLink {url, relayKey}, its key the relay's | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` block of a key with no row makes one, named by publicLabel, answering {publicKey, keep, blocked: true} | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` claim on the relay's row answers the relay's own answer under its status, with mine | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` claim with a key naming no relay row is refused 404 | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` face on the relay's row is the relay's answer, a refusal for a node it holds no email of | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` face with a key naming no relay on the list is refused 404 | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` faceable off answers {key, faceable: false} | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` forget of a blocked key keeps its row, blocked, answering stillBlocked: true | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` forget of a relay's row takes it off the node's list: get then refuses it 404 | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` forget takes a person out, answering {publicKey, forgotten: true, stillBlocked: false}: get then refuses it 404 | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` get answers a row by its key, a contactRow {key, person}, the person with every field its description names | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` get of a key with no row is refused 404 | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` get of a relay's row also answers the relay's row, and no report (its owner hears that on the stream) | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` join by email at a relay that sends no mail is the relay's own refusal under its status | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` join with a key naming no relay row is refused 404 | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` label empty writes the peer's public label as your name for it, the caption the same | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` label of this node's own key is refused 400 | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` label sets your own name for a key, answering {publicKey, myLabel, caption}, the caption that name | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` leave of a relay this node holds no seat on is refused 404 | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` search with no q answers the one table as a contactPage {items, more}, each label the row as JSON, its name and flags | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` search with the blocked yes-filter answers blocked rows alone | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` search with the relay yes-filter answers relay rows alone, the scratch relay among them with its url | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` unblock of this node's own key is refused 400 | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.20 | `spirit/contact/server/test/script.js` unblock takes the block off and nothing more: a person never added stays out of the contacts | Thursday, December 17, 2026, 15:36 UTC |
| ❌ | `spirit/element/mdViewer/script.js` | 0.20 | `spirit/element/mdViewer/test/script.js` a code block is coloured by the CodeMirror mode of its language | Thursday, December 17, 2026, 06:27 UTC |
| ❌ | `spirit/element/mdViewer/script.js` | 0.20 | `spirit/element/mdViewer/test/script.js` a heading, a list, a table, a quote, a link and a code block are drawn as such | Thursday, December 17, 2026, 06:27 UTC |
| ❌ | `spirit/element/mdViewer/script.js` | 0.20 | `spirit/element/mdViewer/test/script.js` destroy empties its container | Thursday, December 17, 2026, 06:27 UTC |
| ❌ | `spirit/element/mdViewer/script.js` | 0.20 | `spirit/element/mdViewer/test/script.js` it loads through spirit.requireScript and create answers an object with setText and destroy | Thursday, December 17, 2026, 06:27 UTC |
| ❌ | `spirit/element/mdViewer/script.js` | 0.20 | `spirit/element/mdViewer/test/script.js` raw html in the text is shown as text and never run: no tag of it is made, no script runs | Thursday, December 17, 2026, 06:27 UTC |
| ❌ | `spirit/element/mdViewer/script.js` | 0.20 | `spirit/element/mdViewer/test/script.js` setText replaces what is shown | Thursday, December 17, 2026, 06:27 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 23:21 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` A's spirit.subscribe and B's are open, as a face of each opens it, each having heard its snapshot | Thursday, December 17, 2026, 15:42 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` B, granted spirit by A, asking A for spirit.subscribe is refused | Thursday, December 17, 2026, 15:42 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` B, granted spirit.peer by A, asking A for spirit.peer.post is refused | Thursday, December 17, 2026, 15:42 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` a card asked of B answers 202 with the post's hash, a string | Thursday, December 17, 2026, 15:42 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` a key acquired is then a contact: contact.get shows it kept, under the label it came with | Thursday, December 17, 2026, 15:41 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` a post to B answers 202 with its hash before its delivered event is on A's stream | Thursday, December 17, 2026, 15:42 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` a post to a key A cannot seal to is refused, and its answer holds no hash | Thursday, December 17, 2026, 15:42 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` acquire adds a key to the contacts with its label, answering 201 {publicKey, publicLabel, keep: true} | Thursday, December 17, 2026, 15:41 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` acquire with a publicLabel that breaks the name rule is refused 400 | Thursday, December 17, 2026, 15:41 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` acquire without a publicKey is refused 400 | Thursday, December 17, 2026, 15:41 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` every event of the post names its queue, the scratch relay's url, and carries its queue's count of posts, a number | Thursday, December 17, 2026, 15:42 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` post with via is refused 400 no-such-argument, naming via | Thursday, December 17, 2026, 15:42 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` the card post's delivered event carries B's card, signed by B, as its text | Thursday, December 17, 2026, 15:42 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` the card post's life on A's stream is accepted, try 1, delivered, in that order | Thursday, December 17, 2026, 15:42 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` the post's delivered event carries no text, B's receipt being empty | Thursday, December 17, 2026, 15:42 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` the post's life on A's stream is accepted, try 1, delivered, in that order | Thursday, December 17, 2026, 15:42 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` with B stopped, a post to B with patienceMs 3000 answers 202 and ends expired, 3 to 6 s after it was accepted | Thursday, December 17, 2026, 15:42 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` the name extraHigh is sent as Anthropic's xhigh, and low, medium and max as they are | Thursday, December 17, 2026, 05:42 UTC |
| ❌ | `spirit/relay/script.js` | 0.20 | `spirit/relay/test/script.js` on a node no verb it declares is served: each is no such verb at the node's door | Thursday, December 17, 2026, 15:37 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.20 | `spirit/testicle/run/none/script.js` spirit/script.js requires spirit/job/processjob/script.js by its path | Thursday, December 17, 2026, 14:48 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.20 | `spirit/testicle/run/none/script.js` spirit/server/app/script.js requires spirit/job/processjob/script.js by its path | Thursday, December 17, 2026, 14:48 UTC |
| ❌ | `spirit/testicle/test/browser/testiclePageRules/script.js` | 0.20 | `spirit/testicle/test/browser/testiclePageRules/test/script.js` the planted repositories are git trees | Thursday, December 17, 2026, 15:31 UTC |
