# Test state: windows

## The files with the most severe reds

A red is a check that failed. Each row is one file: how many reds it has, and its most severe one. Severity is from 0 to 1, how much the check matters.

| | File | Reds | Highest severity | Its most severe red | Checked |
|---|---|---|---|---|---|
| ❌ | `spirit/app/testicle/engine/script.js` | 3 | 0.90 | `spirit/app/testicle/engine/test/script.js` in manual the ttl counts only the run in hand: two scripts changed and one suite pressed, no ttl heard above that suite's own ti | Sunday, December 20, 2026, 17:34 UTC |
| ❌ | `spirit/app/testicle/script.js` | 1 | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Sunday, December 20, 2026, 17:47 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 13 | 0.70 | `spirit/testicle/test/browser/pageRules/test/script.js` the general test runs on six elements with the hung script among them, watched from outside | Sunday, December 20, 2026, 10:14 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 6 | 0.70 | `spirit/app/testicle/lab/test/script.js` a hand with every slot held waits, and is answered the slot a give frees | Sunday, December 20, 2026, 11:52 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 5 | 0.70 | `spirit/testicle/run/none/script.js` every spirit.requireScript of a written path names a file that exists | Sunday, December 20, 2026, 17:44 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 3 | 0.70 | `spirit/app/agent/server/test/script.js` after the restart, the agent's tile opens the app | Sunday, December 20, 2026, 10:34 UTC |
| ❌ | `spirit/bundle/entry/server/script.js` | 1 | 0.70 | `spirit/bundle/entry/server/test/script.js` adding a wider entry takes out the narrower ones it covers | Sunday, December 20, 2026, 10:20 UTC |
| ❌ | `spirit/contact/engine/script.js` | 1 | 0.70 | `spirit/contact/engine/test/script.js` spirit.contact.own is no verb | Sunday, December 20, 2026, 10:34 UTC |
| ❌ | `spirit/grant/server/script.js` | 1 | 0.70 | `spirit/grant/server/test/script.js` add of spirit.fs, or a verb of it, grants it as any path | Sunday, December 20, 2026, 10:20 UTC |
| ❌ | `spirit/relay/server/script.js` | 1 | 0.70 | `spirit/relay/server/test/script.js` the relay serves /spirit/shell/boot/script.js as the node does | Sunday, December 20, 2026, 10:18 UTC |

**Written Sunday, December 20, 2026, 18:38 UTC on Andy Flinn, the Monster by publishdata at `492b10dd9`, from this node's testicle database; no suite was re-run.**

78999 tests, 78960 green, 39 red.

## Cognitive

A model's gaps in the documentation, not failing tests; they are not counted above.

### its documentation says what it does and what its test checks

Each file below does not pass this check: a language model read the script, its test and its documentation and found gaps. Confidence is how sure the model is, severity how much a gap matters, both from 0 to 1, the highest among the gaps of the file's latest run.

| | File | Highest confidence | Highest severity | Checked |
|---|---|---|---|---|
| 🔵 | `spirit/type/string/ID/script.js` | 0.70 | 0.60 | Sunday, December 20, 2026, 15:03 UTC |
| 🔵 | `spirit/testicle/testReport/script.js` | 0.90 | 0.70 | Sunday, December 20, 2026, 15:02 UTC |
| 🔵 | `spirit/testicle/test/any/dbOwnerRules/script.js` | 0.60 | 0.50 | Sunday, December 20, 2026, 15:01 UTC |
| 🔵 | `spirit/testicle/scriptClassify/nodeLoad/script.js` | 0.60 | 0.50 | Sunday, December 20, 2026, 15:00 UTC |
| 🔵 | `spirit/testicle/loadProbe/script.js` | 0.60 | 0.60 | Sunday, December 20, 2026, 14:59 UTC |
| 🔵 | `spirit/testicle/headLessChrome/script.js` | 0.95 | 0.85 | Sunday, December 20, 2026, 14:59 UTC |
| 🔵 | `spirit/relay/dump/script.js` | 0.90 | 0.80 | Sunday, December 20, 2026, 14:57 UTC |
| 🔵 | `spirit/nodeStore/script.js` | 0.90 | 0.70 | Sunday, December 20, 2026, 14:56 UTC |
| 🔵 | `spirit/limits/script.js` | 0.90 | 0.80 | Sunday, December 20, 2026, 14:55 UTC |
| 🔵 | `spirit/element/statusBox/script.js` | 0.80 | 0.60 | Sunday, December 20, 2026, 14:55 UTC |
| 🔵 | `spirit/element/search/contact/detail/script.js` | 0.95 | 0.90 | Sunday, December 20, 2026, 14:54 UTC |
| 🔵 | `spirit/element/search/branch/verb/script.js` | 0.60 | 0.60 | Sunday, December 20, 2026, 14:52 UTC |
| 🔵 | `spirit/app/testicle/script/script.js` | 0.80 | 0.70 | Sunday, December 20, 2026, 14:51 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/scriptRecord/script.js` | 0.90 | 0.70 | Sunday, December 20, 2026, 14:51 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.80 | 0.70 | Sunday, December 20, 2026, 14:50 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.80 | 0.60 | Sunday, December 20, 2026, 14:49 UTC |
| 🔵 | `spirit/app/testicle/job/analyze/script.js` | 0.70 | 0.60 | Sunday, December 20, 2026, 14:49 UTC |
| 🔵 | `spirit/app/testicle/engine/script.js` | 1.00 | 0.90 | Sunday, December 20, 2026, 14:48 UTC |
| 🔵 | `spirit/app/testicle/element/script.js` | 1.00 | 0.95 | Sunday, December 20, 2026, 14:44 UTC |
| 🔵 | `spirit/app/testicle/database/script.js` | 0.90 | 0.70 | Sunday, December 20, 2026, 14:40 UTC |
| 🔵 | `spirit/app/testicle/client/script.js` | 0.90 | 0.80 | Sunday, December 20, 2026, 14:40 UTC |
| 🔵 | `spirit/server/app/script.js` | 0.90 | 0.70 | Sunday, December 20, 2026, 09:10 UTC |
| 🔵 | `spirit/element/search/file/detail/script.js` | 0.85 | 0.90 | Sunday, December 20, 2026, 09:09 UTC |
| 🔵 | `spirit/element/search/app/row/script.js` | 0.60 | 0.60 | Sunday, December 20, 2026, 09:09 UTC |
| 🔵 | `spirit/element/script.js` | 0.70 | 0.60 | Sunday, December 20, 2026, 09:08 UTC |
| 🔵 | `spirit/console/command/script.js` | 0.80 | 0.60 | Sunday, December 20, 2026, 09:08 UTC |
| 🔵 | `spirit/type/string/helper/script.js` | 0.60 | 0.50 | Sunday, December 20, 2026, 06:39 UTC |
| 🔵 | `spirit/testicle/test/browser/pageRules/script.js` | 0.80 | 0.60 | Sunday, December 20, 2026, 06:38 UTC |
| 🔵 | `spirit/element/search/provider/list/script.js` | 0.60 | 0.60 | Sunday, December 20, 2026, 06:38 UTC |
| 🔵 | `spirit/app/testicle/turn/script.js` | 0.50 | 0.40 | Sunday, December 20, 2026, 06:37 UTC |
| 🔵 | `spirit/app/testicle/testicle/script.js` | 0.60 | 0.60 | Sunday, December 20, 2026, 06:37 UTC |
| 🔵 | `spirit/app/testicle/rowsServed/script.js` | 0.60 | 0.50 | Sunday, December 20, 2026, 06:36 UTC |
| 🔵 | `spirit/app/testicle/pages/script.js` | 0.60 | 0.60 | Sunday, December 20, 2026, 06:35 UTC |
| 🔵 | `spirit/app/server/script.js` | 0.60 | 0.60 | Sunday, December 20, 2026, 06:35 UTC |
| 🔵 | `spirit/app/desk/client/cacheRules/script.js` | 0.80 | 0.70 | Sunday, December 20, 2026, 06:34 UTC |
| 🔵 | `spirit/testicle/test/any/exposedRules/script.js` | 0.80 | 0.80 | Sunday, December 20, 2026, 06:27 UTC |
| 🔵 | `spirit/testicle/test/any/cacheRules/script.js` | 0.60 | 0.50 | Sunday, December 20, 2026, 06:27 UTC |
| 🔵 | `spirit/testicle/scriptClassify/script.js` | 0.70 | 0.60 | Sunday, December 20, 2026, 06:26 UTC |
| 🔵 | `spirit/testicle/pageMount/script.js` | 0.80 | 0.70 | Sunday, December 20, 2026, 06:25 UTC |
| 🔵 | `spirit/element/search/testicle/list/script.js` | 0.60 | 0.60 | Sunday, December 20, 2026, 06:23 UTC |
| 🔵 | `spirit/element/search/testicle/detail/script.js` | 0.80 | 0.70 | Sunday, December 20, 2026, 06:22 UTC |
| 🔵 | `spirit/element/search/suite/list/script.js` | 0.60 | 0.70 | Sunday, December 20, 2026, 06:22 UTC |
| 🔵 | `spirit/element/search/script/script.js` | 0.70 | 0.60 | Sunday, December 20, 2026, 06:21 UTC |
| 🔵 | `spirit/element/search/script.js` | 0.99 | 1.00 | Sunday, December 20, 2026, 06:21 UTC |
| 🔵 | `spirit/element/search/provider/offer/list/script.js` | 0.60 | 0.60 | Sunday, December 20, 2026, 06:12 UTC |
| 🔵 | `spirit/element/search/job/list/script.js` | 0.80 | 0.60 | Sunday, December 20, 2026, 06:11 UTC |
| 🔵 | `spirit/element/search/icon/list/script.js` | 0.70 | 0.60 | Sunday, December 20, 2026, 06:10 UTC |
| 🔵 | `spirit/element/search/file/row/script.js` | 0.60 | 0.60 | Sunday, December 20, 2026, 06:10 UTC |
| 🔵 | `spirit/element/nodeInfo/script.js` | 0.85 | 0.60 | Sunday, December 20, 2026, 06:09 UTC |
| 🔵 | `spirit/element/joinList/script.js` | 0.80 | 0.60 | Sunday, December 20, 2026, 06:08 UTC |
| 🔵 | `spirit/element/introSpector/script.js` | 0.70 | 0.70 | Sunday, December 20, 2026, 06:08 UTC |
| 🔵 | `spirit/element/cognitiveTab/script.js` | 0.80 | 0.70 | Sunday, December 20, 2026, 06:07 UTC |
| 🔵 | `spirit/element/cognitiveJobEditor/script.js` | 0.70 | 0.60 | Sunday, December 20, 2026, 06:07 UTC |
| 🔵 | `spirit/element/codeEditor/script.js` | 0.60 | 0.60 | Sunday, December 20, 2026, 06:06 UTC |
| 🔵 | `spirit/app/text/element/script.js` | 0.60 | 0.60 | Sunday, December 20, 2026, 06:05 UTC |
| 🔵 | `spirit/app/media/element/script.js` | 0.70 | 0.70 | Sunday, December 20, 2026, 05:59 UTC |
| 🔵 | `spirit/app/join/element/script.js` | 0.60 | 0.50 | Sunday, December 20, 2026, 05:59 UTC |
| 🔵 | `spirit/app/info/element/script.js` | 0.60 | 0.50 | Sunday, December 20, 2026, 05:58 UTC |
| 🔵 | `spirit/app/icons/element/script.js` | 0.70 | 0.50 | Sunday, December 20, 2026, 05:58 UTC |
| 🔵 | `spirit/app/grants/element/script.js` | 0.80 | 0.70 | Sunday, December 20, 2026, 05:57 UTC |
| 🔵 | `spirit/app/file/element/script.js` | 0.60 | 0.60 | Sunday, December 20, 2026, 05:57 UTC |
| 🔵 | `spirit/app/agent/element/script.js` | 0.80 | 0.70 | Sunday, December 20, 2026, 05:56 UTC |
| 🔵 | `spirit/word/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 23:28 UTC |
| 🔵 | `spirit/type/string/wordSelect/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 23:26 UTC |
| 🔵 | `spirit/type/string/routeSelect/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 23:26 UTC |
| 🔵 | `spirit/type/string/relay/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 23:25 UTC |
| 🔵 | `spirit/type/string/labelSelect/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 23:25 UTC |
| 🔵 | `spirit/type/string/json/script.js` | 0.50 | 0.50 | Saturday, December 19, 2026, 23:24 UTC |
| 🔵 | `spirit/type/string/glyphSelect/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 23:23 UTC |
| 🔵 | `spirit/type/string/fileSelect/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 23:23 UTC |
| 🔵 | `spirit/type/string/file/scriptSelect/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 23:23 UTC |
| 🔵 | `spirit/type/string/file/script/testicle/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 23:22 UTC |
| 🔵 | `spirit/type/string/file/script/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 23:22 UTC |
| 🔵 | `spirit/type/string/descriptionSelect/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 23:21 UTC |
| 🔵 | `spirit/type/string/IDNewSelect/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 23:21 UTC |
| 🔵 | `spirit/type/string/IDNew/script.js` | 0.80 | 0.50 | Saturday, December 19, 2026, 23:20 UTC |
| 🔵 | `spirit/type/object/suiteWholeLabAsk/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 23:19 UTC |
| 🔵 | `spirit/type/object/suiteSetAsk/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 23:19 UTC |
| 🔵 | `spirit/trafficLog/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 23:18 UTC |
| 🔵 | `spirit/testicle/verbRequest/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 23:18 UTC |
| 🔵 | `spirit/testicle/testModule/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 23:16 UTC |
| 🔵 | `spirit/testicle/test/node/testicleCheckRules/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 23:16 UTC |
| 🔵 | `spirit/testicle/test/node/placeRules/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 23:15 UTC |
| 🔵 | `spirit/testicle/test/browser/testiclePageRules/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 23:14 UTC |
| 🔵 | `spirit/testicle/test/browser/searchPageRules/script.js` | 0.70 | 0.70 | Saturday, December 19, 2026, 23:14 UTC |
| 🔵 | `spirit/testicle/test/browser/placeRules/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 23:13 UTC |
| 🔵 | `spirit/testicle/test/browser/formRules/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 23:12 UTC |
| 🔵 | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.90 | 0.60 | Saturday, December 19, 2026, 23:11 UTC |
| 🔵 | `spirit/testicle/test/app/any/singularRules/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 23:11 UTC |
| 🔵 | `spirit/testicle/test/app/any/folderRules/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 23:10 UTC |
| 🔵 | `spirit/testicle/test/app/any/appTreeRules/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 23:10 UTC |
| 🔵 | `spirit/testicle/test/app/any/appAppRules/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 23:08 UTC |
| 🔵 | `spirit/testicle/test/any/verbOpRules/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 23:08 UTC |
| 🔵 | `spirit/testicle/test/any/verbNameRules/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 23:07 UTC |
| 🔵 | `spirit/testicle/test/any/verbIdRules/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 23:06 UTC |
| 🔵 | `spirit/testicle/test/any/verbAnswerRules/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 23:05 UTC |
| 🔵 | `spirit/testicle/test/any/vendoredRules/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 23:05 UTC |
| 🔵 | `spirit/testicle/test/any/typeRules/script.js` | 0.85 | 0.60 | Saturday, December 19, 2026, 23:04 UTC |
| 🔵 | `spirit/testicle/test/any/typeNameRules/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 23:03 UTC |
| 🔵 | `spirit/testicle/test/any/twigRules/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 23:03 UTC |
| 🔵 | `spirit/testicle/test/any/searchTreeRules/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 23:02 UTC |
| 🔵 | `spirit/server/script.js` | 0.95 | 0.90 | Saturday, December 19, 2026, 22:56 UTC |
| 🔵 | `spirit/element/workBench/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 22:48 UTC |
| 🔵 | `spirit/element/testicleSetting/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 22:47 UTC |
| 🔵 | `spirit/element/table/row/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:47 UTC |
| 🔵 | `spirit/element/table/persona/row/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 22:46 UTC |
| 🔵 | `spirit/element/table/persona/list/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 22:45 UTC |
| 🔵 | `spirit/element/table/model/row/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 22:45 UTC |
| 🔵 | `spirit/element/table/model/list/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:44 UTC |
| 🔵 | `spirit/element/table/list/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 22:44 UTC |
| 🔵 | `spirit/element/search/testicle/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 22:43 UTC |
| 🔵 | `spirit/element/search/testicle/row/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 22:42 UTC |
| 🔵 | `spirit/element/search/suite/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 22:40 UTC |
| 🔵 | `spirit/element/search/suite/row/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:40 UTC |
| 🔵 | `spirit/element/search/script/row/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 22:38 UTC |
| 🔵 | `spirit/element/search/script/detail/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 22:38 UTC |
| 🔵 | `spirit/element/search/provider/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:36 UTC |
| 🔵 | `spirit/element/search/provider/row/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 22:35 UTC |
| 🔵 | `spirit/element/search/provider/offer/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:35 UTC |
| 🔵 | `spirit/element/search/provider/offer/row/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:34 UTC |
| 🔵 | `spirit/element/search/provider/offer/detail/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:33 UTC |
| 🔵 | `spirit/element/search/provider/detail/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:32 UTC |
| 🔵 | `spirit/element/search/job/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 22:32 UTC |
| 🔵 | `spirit/element/search/job/row/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 22:31 UTC |
| 🔵 | `spirit/element/search/job/detail/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 22:30 UTC |
| 🔵 | `spirit/element/search/icon/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:30 UTC |
| 🔵 | `spirit/element/search/icon/row/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:29 UTC |
| 🔵 | `spirit/element/search/grant/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 22:28 UTC |
| 🔵 | `spirit/element/search/grant/row/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:27 UTC |
| 🔵 | `spirit/element/search/grant/list/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 22:27 UTC |
| 🔵 | `spirit/element/search/grant/grantsPanel/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 22:26 UTC |
| 🔵 | `spirit/element/search/grant/detail/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:19 UTC |
| 🔵 | `spirit/element/search/file/tile/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 22:19 UTC |
| 🔵 | `spirit/element/search/file/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:18 UTC |
| 🔵 | `spirit/element/search/file/list/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 22:17 UTC |
| 🔵 | `spirit/element/search/contact/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 22:16 UTC |
| 🔵 | `spirit/element/search/contact/row/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 22:15 UTC |
| 🔵 | `spirit/element/search/contact/list/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 22:14 UTC |
| 🔵 | `spirit/element/search/bundle/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 22:13 UTC |
| 🔵 | `spirit/element/search/bundle/row/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:12 UTC |
| 🔵 | `spirit/element/search/bundle/list/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:12 UTC |
| 🔵 | `spirit/element/search/bundle/entry/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:11 UTC |
| 🔵 | `spirit/element/search/bundle/entry/row/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:10 UTC |
| 🔵 | `spirit/element/search/bundle/entry/list/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 22:10 UTC |
| 🔵 | `spirit/element/search/bundle/detail/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 22:09 UTC |
| 🔵 | `spirit/element/search/branch/selector/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:08 UTC |
| 🔵 | `spirit/element/search/branch/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 22:07 UTC |
| 🔵 | `spirit/element/search/branch/row/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 22:07 UTC |
| 🔵 | `spirit/element/search/branch/list/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 22:06 UTC |
| 🔵 | `spirit/element/search/app/tile/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:06 UTC |
| 🔵 | `spirit/element/search/app/serverDEBUG/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:05 UTC |
| 🔵 | `spirit/element/search/app/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:05 UTC |
| 🔵 | `spirit/element/search/app/rowFormToggle/script.js` | 0.80 | 0.50 | Saturday, December 19, 2026, 22:04 UTC |
| 🔵 | `spirit/element/search/app/rowFormAppActive/script.js` | 0.70 | 0.80 | Saturday, December 19, 2026, 22:04 UTC |
| 🔵 | `spirit/element/search/app/list/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:03 UTC |
| 🔵 | `spirit/element/search/app/detail/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 22:02 UTC |
| 🔵 | `spirit/element/search/app/changeAppLabel/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 22:02 UTC |
| 🔵 | `spirit/element/search/app/changeAppIcon/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:01 UTC |
| 🔵 | `spirit/element/rowForm/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:00 UTC |
| 🔵 | `spirit/element/rotateKey/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 22:00 UTC |
| 🔵 | `spirit/element/panel/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 21:59 UTC |
| 🔵 | `spirit/element/oneShotJobElement/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 21:58 UTC |
| 🔵 | `spirit/element/monitor/value/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 21:57 UTC |
| 🔵 | `spirit/element/monitor/task/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 21:56 UTC |
| 🔵 | `spirit/element/monitor/job/uptime/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 21:55 UTC |
| 🔵 | `spirit/element/monitor/job/script.js` | 0.50 | 0.50 | Saturday, December 19, 2026, 21:55 UTC |
| 🔵 | `spirit/element/monitor/job/running/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 21:54 UTC |
| 🔵 | `spirit/element/monitor/job/memory/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 21:54 UTC |
| 🔵 | `spirit/element/monitor/job/delay/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 21:53 UTC |
| 🔵 | `spirit/element/monitor/job/cpu/script.js` | 0.80 | 0.50 | Saturday, December 19, 2026, 21:53 UTC |
| 🔵 | `spirit/element/monitor/job/connections/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 21:52 UTC |
| 🔵 | `spirit/element/joinForm/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 21:52 UTC |
| 🔵 | `spirit/element/inviteForm/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 21:51 UTC |
| 🔵 | `spirit/element/faceForm/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 21:50 UTC |
| 🔵 | `spirit/element/chatPane/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 21:47 UTC |
| 🔵 | `spirit/element/changeMyLabel/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 21:47 UTC |
| 🔵 | `spirit/element/changeMyDescription/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 21:46 UTC |
| 🔵 | `spirit/element/bundleEditor/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 21:46 UTC |
| 🔵 | `spirit/app/provider/element/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 21:38 UTC |
| 🔵 | `spirit/app/monitor/element/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 21:38 UTC |
| 🔵 | `spirit/app/job/element/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 21:36 UTC |
| 🔵 | `spirit/app/introspector/element/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 21:36 UTC |
| 🔵 | `spirit/app/desk/element/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 21:32 UTC |
| 🔵 | `spirit/app/desk/element/deskDetails/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 21:32 UTC |
| 🔵 | `spirit/app/desk/element/desk/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 21:31 UTC |
| 🔵 | `spirit/app/contact/element/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 21:31 UTC |
| 🔵 | `spirit/app/chat/element/script.js` | 0.70 | 0.70 | Saturday, December 19, 2026, 21:30 UTC |
| 🔵 | `spirit/app/chat/element/contactLabel/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 21:30 UTC |
| 🔵 | `spirit/testicle/test/any/titleRules/script.js` | 0.85 | 0.60 | Saturday, December 19, 2026, 18:51 UTC |
| 🔵 | `spirit/testicle/test/any/testicleScriptRules/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 18:50 UTC |
| 🔵 | `spirit/testicle/test/any/testReachRules/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 18:49 UTC |
| 🔵 | `spirit/testicle/test/any/searchRunRules/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 18:48 UTC |
| 🔵 | `spirit/testicle/test/any/searchRules/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 18:48 UTC |
| 🔵 | `spirit/testicle/test/any/searchFileRules/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 18:47 UTC |
| 🔵 | `spirit/testicle/test/any/runFolderRules/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 18:47 UTC |
| 🔵 | `spirit/testicle/test/any/runArgumentsRules/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 18:46 UTC |
| 🔵 | `spirit/testicle/test/any/pollutionRules/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 18:45 UTC |
| 🔵 | `spirit/testicle/test/any/oneNameRules/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 18:45 UTC |
| 🔵 | `spirit/testicle/test/any/oldNameRules/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 18:44 UTC |
| 🔵 | `spirit/testicle/test/any/noFuckingGarbage/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 18:43 UTC |
| 🔵 | `spirit/testicle/test/any/movedFileRules/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 18:43 UTC |
| 🔵 | `spirit/testicle/test/any/moduleRules/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 18:42 UTC |
| 🔵 | `spirit/testicle/test/any/mergeRules/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 18:41 UTC |
| 🔵 | `spirit/testicle/test/any/labRules/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 18:40 UTC |
| 🔵 | `spirit/testicle/test/any/labNodeRules/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 18:40 UTC |
| 🔵 | `spirit/testicle/test/any/labCallRules/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 18:39 UTC |
| 🔵 | `spirit/testicle/test/any/jobAliveRules/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 18:39 UTC |
| 🔵 | `spirit/testicle/test/any/inputFieldRules/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 18:38 UTC |
| 🔵 | `spirit/testicle/test/any/hashFieldRules/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 18:37 UTC |
| 🔵 | `spirit/testicle/test/any/fullPathRules/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 18:37 UTC |
| 🔵 | `spirit/testicle/test/any/elementHomeRules/script.js` | 0.70 | 0.70 | Saturday, December 19, 2026, 18:35 UTC |
| 🔵 | `spirit/testicle/test/any/elementCodeRules/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 18:35 UTC |
| 🔵 | `spirit/testicle/test/any/debugRules/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 18:34 UTC |
| 🔵 | `spirit/testicle/test/any/deadPathRules/script.js` | 0.50 | 0.40 | Saturday, December 19, 2026, 18:34 UTC |
| 🔵 | `spirit/testicle/test/any/dateWriterRules/script.js` | 0.90 | 0.60 | Saturday, December 19, 2026, 18:33 UTC |
| 🔵 | `spirit/testicle/test/any/dateVerbRules/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 18:31 UTC |
| 🔵 | `spirit/testicle/test/any/datePainterRules/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 18:30 UTC |
| 🔵 | `spirit/testicle/test/any/dateMigrationRules/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 18:30 UTC |
| 🔵 | `spirit/testicle/test/any/dateColumnRules/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 18:29 UTC |
| 🔵 | `spirit/testicle/test/any/commentRules/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 18:28 UTC |
| 🔵 | `spirit/testicle/test/any/codeReadRules/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 18:28 UTC |
| 🔵 | `spirit/testicle/test/any/climbRules/script.js` | 0.90 | 0.60 | Saturday, December 19, 2026, 18:27 UTC |
| 🔵 | `spirit/testicle/test/any/bucketRules/script.js` | 0.70 | 0.70 | Saturday, December 19, 2026, 18:26 UTC |
| 🔵 | `spirit/testicle/test/any/branchWordRules/script.js` | 0.70 | 0.70 | Saturday, December 19, 2026, 18:25 UTC |
| 🔵 | `spirit/testicle/test/any/branchRules/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 18:25 UTC |
| 🔵 | `spirit/testicle/test/any/branchFileRules/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 18:23 UTC |
| 🔵 | `spirit/testicle/run/none/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 18:22 UTC |
| 🔵 | `spirit/testicle/run/node/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 18:21 UTC |
| 🔵 | `spirit/testicle/run/browser/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 18:20 UTC |
| 🔵 | `spirit/testicle/planter/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 18:20 UTC |
| 🔵 | `spirit/testicle/labNodes/script.js` | 0.85 | 0.70 | Saturday, December 19, 2026, 18:18 UTC |
| 🔵 | `spirit/testicle/jobStream/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 18:18 UTC |
| 🔵 | `spirit/testicle/garbageArguments/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 18:16 UTC |
| 🔵 | `spirit/tempFolder/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 18:15 UTC |
| 🔵 | `spirit/streamSink/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 18:15 UTC |
| 🔵 | `spirit/streamBundle/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 18:14 UTC |
| 🔵 | `spirit/sseClient/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 18:14 UTC |
| 🔵 | `spirit/shell/seal/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 18:13 UTC |
| 🔵 | `spirit/sendMail/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 18:03 UTC |
| 🔵 | `spirit/sendMail/mailgun/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 18:03 UTC |
| 🔵 | `spirit/seenPeers/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 18:02 UTC |
| 🔵 | `spirit/search/string/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 18:01 UTC |
| 🔵 | `spirit/search/object/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 18:00 UTC |
| 🔵 | `spirit/seal/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 18:00 UTC |
| 🔵 | `spirit/script.js` | 1.00 | 0.95 | Saturday, December 19, 2026, 17:59 UTC |
| 🔵 | `spirit/router/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 17:57 UTC |
| 🔵 | `spirit/relayUrl/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 17:56 UTC |
| 🔵 | `spirit/relayRequest/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 17:56 UTC |
| 🔵 | `spirit/relayAuth/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 17:55 UTC |
| 🔵 | `spirit/relay/status/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 17:55 UTC |
| 🔵 | `spirit/relay/server/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 17:54 UTC |
| 🔵 | `spirit/relay/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 17:53 UTC |
| 🔵 | `spirit/relay/processor/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 17:52 UTC |
| 🔵 | `spirit/relay/presence/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 17:52 UTC |
| 🔵 | `spirit/relay/peerRank/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 17:51 UTC |
| 🔵 | `spirit/relay/limits/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 17:51 UTC |
| 🔵 | `spirit/relay/invites/script.js` | 0.80 | 0.50 | Saturday, December 19, 2026, 17:50 UTC |
| 🔵 | `spirit/relay/faceRoute/script.js` | 0.60 | 0.70 | Saturday, December 19, 2026, 17:49 UTC |
| 🔵 | `spirit/relay/configHelper/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 17:48 UTC |
| 🔵 | `spirit/relay/client/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 17:48 UTC |
| 🔵 | `spirit/provider/server/script.js` | 0.90 | 0.90 | Saturday, December 19, 2026, 17:47 UTC |
| 🔵 | `spirit/provider/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 17:46 UTC |
| 🔵 | `spirit/provider/proxy/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 17:46 UTC |
| 🔵 | `spirit/provider/plugin/anthropic/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 17:45 UTC |
| 🔵 | `spirit/provider/offer/server/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 17:45 UTC |
| 🔵 | `spirit/provider/offer/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 17:44 UTC |
| 🔵 | `spirit/provider/offer/client/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 17:43 UTC |
| 🔵 | `spirit/provider/client/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 17:43 UTC |
| 🔵 | `spirit/peer/server/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 17:42 UTC |
| 🔵 | `spirit/peer/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 17:42 UTC |
| 🔵 | `spirit/peer/relay/key/seal/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 17:41 UTC |
| 🔵 | `spirit/peer/relay/key/script.js` | 0.90 | 0.90 | Saturday, December 19, 2026, 17:41 UTC |
| 🔵 | `spirit/peer/post/script.js` | 0.70 | 0.70 | Saturday, December 19, 2026, 17:40 UTC |
| 🔵 | `spirit/peer/post/queue/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 17:39 UTC |
| 🔵 | `spirit/peer/packet/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 17:39 UTC |
| 🔵 | `spirit/peer/file/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 17:38 UTC |
| 🔵 | `spirit/peer/door/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 17:37 UTC |
| 🔵 | `spirit/peer/client/script.js` | 0.90 | 0.90 | Saturday, December 19, 2026, 17:37 UTC |
| 🔵 | `spirit/peer/arrivals/script.js` | 0.90 | 0.90 | Saturday, December 19, 2026, 17:36 UTC |
| 🔵 | `spirit/path/script.js` | 0.90 | 0.60 | Saturday, December 19, 2026, 17:36 UTC |
| 🔵 | `spirit/nodeSettings/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 17:34 UTC |
| 🔵 | `spirit/nodeSearches/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 17:33 UTC |
| 🔵 | `spirit/nodeCard/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 17:33 UTC |
| 🔵 | `spirit/net/server/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 17:32 UTC |
| 🔵 | `spirit/net/script.js` | 0.50 | 0.60 | Saturday, December 19, 2026, 17:32 UTC |
| 🔵 | `spirit/net/fence/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 17:31 UTC |
| 🔵 | `spirit/net/client/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 17:31 UTC |
| 🔵 | `spirit/listLimiter/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 17:30 UTC |
| 🔵 | `spirit/job/server/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 17:29 UTC |
| 🔵 | `spirit/job/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 17:28 UTC |
| 🔵 | `spirit/job/run/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 17:28 UTC |
| 🔵 | `spirit/job/processjob/script.js` | 0.85 | 0.70 | Saturday, December 19, 2026, 17:27 UTC |
| 🔵 | `spirit/job/peerbranchsearch/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 17:27 UTC |
| 🔵 | `spirit/job/peerbranchsearch/client/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 17:26 UTC |
| 🔵 | `spirit/job/peerbranchsearch/cgi/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 17:26 UTC |
| 🔵 | `spirit/job/joinstepsjob/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 17:25 UTC |
| 🔵 | `spirit/job/engine/script.js` | 1.00 | 1.00 | Saturday, December 19, 2026, 17:25 UTC |
| 🔵 | `spirit/job/client/script.js` | 1.00 | 0.80 | Saturday, December 19, 2026, 17:19 UTC |
| 🔵 | `spirit/introSpector/script.js` | 0.70 | 0.80 | Saturday, December 19, 2026, 17:18 UTC |
| 🔵 | `spirit/grant/server/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 17:17 UTC |
| 🔵 | `spirit/grant/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 17:17 UTC |
| 🔵 | `spirit/grant/client/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 17:16 UTC |
| 🔵 | `spirit/grant/auth/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 17:16 UTC |
| 🔵 | `spirit/git/push/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 17:15 UTC |
| 🔵 | `spirit/fs/server/script.js` | 1.00 | 0.90 | Saturday, December 19, 2026, 17:15 UTC |
| 🔵 | `spirit/fs/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 17:11 UTC |
| 🔵 | `spirit/fs/node/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 17:10 UTC |
| 🔵 | `spirit/fs/fileSystem/script.js` | 1.00 | 0.90 | Saturday, December 19, 2026, 17:10 UTC |
| 🔵 | `spirit/fs/dataset/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 17:05 UTC |
| 🔵 | `spirit/fs/coreFiles/script.js` | 0.75 | 0.60 | Saturday, December 19, 2026, 17:05 UTC |
| 🔵 | `spirit/fs/client/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 17:04 UTC |
| 🔵 | `spirit/eventEngine/script.js` | 0.85 | 0.80 | Saturday, December 19, 2026, 17:04 UTC |
| 🔵 | `spirit/error/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 17:03 UTC |
| 🔵 | `spirit/contact/server/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 16:52 UTC |
| 🔵 | `spirit/contact/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 16:52 UTC |
| 🔵 | `spirit/contact/ownerBadge/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 16:51 UTC |
| 🔵 | `spirit/contact/nodePresence/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:51 UTC |
| 🔵 | `spirit/contact/hub/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 16:50 UTC |
| 🔵 | `spirit/contact/faceHome/script.js` | 1.00 | 0.90 | Saturday, December 19, 2026, 16:50 UTC |
| 🔵 | `spirit/contact/engine/script.js` | 0.90 | 0.90 | Saturday, December 19, 2026, 16:46 UTC |
| 🔵 | `spirit/contact/client/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 16:45 UTC |
| 🔵 | `spirit/console/loop/script.js` | 0.90 | 0.60 | Saturday, December 19, 2026, 16:45 UTC |
| 🔵 | `spirit/client/script.js` | 0.90 | 0.60 | Saturday, December 19, 2026, 16:44 UTC |
| 🔵 | `spirit/bundle/server/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:43 UTC |
| 🔵 | `spirit/bundle/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 16:42 UTC |
| 🔵 | `spirit/bundle/entry/server/script.js` | 0.70 | 0.80 | Saturday, December 19, 2026, 16:41 UTC |
| 🔵 | `spirit/bundle/entry/script.js` | 0.80 | 0.50 | Saturday, December 19, 2026, 16:41 UTC |
| 🔵 | `spirit/bundle/entry/client/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 16:40 UTC |
| 🔵 | `spirit/bundle/client/script.js` | 0.90 | 0.90 | Saturday, December 19, 2026, 16:40 UTC |
| 🔵 | `spirit/app/testicle/titleRename/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:39 UTC |
| 🔵 | `spirit/app/testicle/server/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 16:37 UTC |
| 🔵 | `spirit/app/testicle/scriptJsonClear/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 16:37 UTC |
| 🔵 | `spirit/app/testicle/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 16:36 UTC |
| 🔵 | `spirit/app/testicle/runLimit/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:35 UTC |
| 🔵 | `spirit/app/testicle/runAllResults/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:35 UTC |
| 🔵 | `spirit/app/testicle/preferences/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 16:34 UTC |
| 🔵 | `spirit/app/testicle/lab/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 16:33 UTC |
| 🔵 | `spirit/app/testicle/job/run/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 16:32 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/times/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 16:31 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:30 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/client/script.js` | 0.50 | 0.60 | Saturday, December 19, 2026, 16:29 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/agentReadme/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 16:28 UTC |
| 🔵 | `spirit/app/testicle/job/headlessbrowser/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 16:27 UTC |
| 🔵 | `spirit/app/testicle/job/classify/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 16:27 UTC |
| 🔵 | `spirit/app/testicle/engine/repair/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 16:22 UTC |
| 🔵 | `spirit/app/testicle/engine/processes/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 16:21 UTC |
| 🔵 | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 16:21 UTC |
| 🔵 | `spirit/app/testicle/cognitive/job/gaps/judgedHash/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 16:20 UTC |
| 🔵 | `spirit/app/testicle/cognitive/job/gaps/client/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 16:19 UTC |
| 🔵 | `spirit/app/testicle/cognitive/job/gaps/cgi/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 16:19 UTC |
| 🔵 | `spirit/app/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:17 UTC |
| 🔵 | `spirit/app/pushorigin/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:16 UTC |
| 🔵 | `spirit/app/pushorigin/engine/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 16:16 UTC |
| 🔵 | `spirit/app/pushorigin/client/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:15 UTC |
| 🔵 | `spirit/app/pushorigin/cgi/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 16:15 UTC |
| 🔵 | `spirit/app/pullorigin/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:14 UTC |
| 🔵 | `spirit/app/pullorigin/engine/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 16:14 UTC |
| 🔵 | `spirit/app/pullorigin/client/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:13 UTC |
| 🔵 | `spirit/app/pullorigin/cgi/script.js` | 0.70 | 0.70 | Saturday, December 19, 2026, 16:13 UTC |
| 🔵 | `spirit/app/manager/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 16:12 UTC |
| 🔵 | `spirit/app/icons/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 16:12 UTC |
| 🔵 | `spirit/app/icons/engine/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 16:11 UTC |
| 🔵 | `spirit/app/icons/client/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 16:10 UTC |
| 🔵 | `spirit/app/icons/cgi/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 16:10 UTC |
| 🔵 | `spirit/app/desk/type/string/wordSelect/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:09 UTC |
| 🔵 | `spirit/app/desk/type/string/paragraphSelect/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:09 UTC |
| 🔵 | `spirit/app/desk/type/string/deskIdSelect/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 16:08 UTC |
| 🔵 | `spirit/app/desk/type/string/box/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:08 UTC |
| 🔵 | `spirit/app/desk/server/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 16:07 UTC |
| 🔵 | `spirit/app/desk/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 16:07 UTC |
| 🔵 | `spirit/app/desk/engine/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 16:06 UTC |
| 🔵 | `spirit/app/desk/client/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 14:46 UTC |
| 🔵 | `spirit/app/cognitivejob/element/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 14:44 UTC |
| 🔵 | `spirit/app/client/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 14:43 UTC |
| 🔵 | `spirit/app/chat/server/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 14:43 UTC |
| 🔵 | `spirit/app/chat/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 14:42 UTC |
| 🔵 | `spirit/app/chat/engine/script.js` | 0.90 | 0.90 | Saturday, December 19, 2026, 14:42 UTC |
| 🔵 | `spirit/app/chat/client/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 14:40 UTC |
| 🔵 | `spirit/app/agent/server/script.js` | 0.80 | 0.90 | Saturday, December 19, 2026, 14:40 UTC |
| 🔵 | `spirit/app/agent/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 14:39 UTC |
| 🔵 | `spirit/app/agent/run/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 14:38 UTC |
| 🔵 | `spirit/app/agent/row/script.js` | 0.90 | 0.90 | Saturday, December 19, 2026, 14:38 UTC |
| 🔵 | `spirit/app/agent/persona/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 14:36 UTC |
| 🔵 | `spirit/app/agent/model/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 14:35 UTC |
| 🔵 | `spirit/app/agent/engine/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 14:35 UTC |
| 🔵 | `spirit/app/agent/client/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 14:34 UTC |
| 🔵 | `spirit/app/adapter/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 14:34 UTC |
| 🔵 | `spirit/api/openaichat/server/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 14:32 UTC |
| 🔵 | `spirit/api/openaichat/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 14:32 UTC |
| 🔵 | `spirit/api/openaichat/proxy/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 14:31 UTC |
| 🔵 | `spirit/api/openaichat/client/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 14:31 UTC |
| 🔵 | `spirit/element/mdViewer/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 05:35 UTC |
| 🔵 | `spirit/type/string/word/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:36 UTC |
| 🔵 | `spirit/type/string/testResult/script.js` | 0.90 | 0.70 | Thursday, December 17, 2026, 22:36 UTC |
| 🔵 | `spirit/type/string/signature/script.js` | 0.90 | 0.50 | Thursday, December 17, 2026, 22:35 UTC |
| 🔵 | `spirit/type/string/sealed/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:34 UTC |
| 🔵 | `spirit/type/string/route/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:34 UTC |
| 🔵 | `spirit/type/string/phase/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 22:33 UTC |
| 🔵 | `spirit/type/string/path/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:32 UTC |
| 🔵 | `spirit/type/string/paragraph/script.js` | 0.80 | 0.60 | Thursday, December 17, 2026, 22:32 UTC |
| 🔵 | `spirit/type/string/linklabel/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:31 UTC |
| 🔵 | `spirit/type/string/label/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:30 UTC |
| 🔵 | `spirit/type/string/httpMethod/script.js` | 0.80 | 0.60 | Thursday, December 17, 2026, 22:29 UTC |
| 🔵 | `spirit/type/string/hex/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:29 UTC |
| 🔵 | `spirit/type/string/glyph/script.js` | 0.90 | 0.60 | Thursday, December 17, 2026, 22:27 UTC |
| 🔵 | `spirit/type/string/fileContent/script.js` | 0.85 | 0.80 | Thursday, December 17, 2026, 22:26 UTC |
| 🔵 | `spirit/type/string/file/script.js` | 0.90 | 0.90 | Thursday, December 17, 2026, 22:24 UTC |
| 🔵 | `spirit/type/string/email/script.js` | 0.90 | 0.80 | Thursday, December 17, 2026, 22:24 UTC |
| 🔵 | `spirit/type/string/effortName/script.js` | 0.80 | 0.60 | Thursday, December 17, 2026, 22:23 UTC |
| 🔵 | `spirit/type/string/description/script.js` | 0.80 | 0.60 | Thursday, December 17, 2026, 22:22 UTC |
| 🔵 | `spirit/type/string/agentWord/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 22:22 UTC |
| 🔵 | `spirit/type/string/URL/script.js` | 0.90 | 0.60 | Thursday, December 17, 2026, 22:21 UTC |
| 🔵 | `spirit/type/object/verbsDebugAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:19 UTC |
| 🔵 | `spirit/type/object/verbList/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 22:19 UTC |
| 🔵 | `spirit/type/object/verbAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:18 UTC |
| 🔵 | `spirit/type/object/unsubscribed/script.js` | 0.90 | 0.60 | Thursday, December 17, 2026, 22:18 UTC |
| 🔵 | `spirit/type/object/thinking/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:17 UTC |
| 🔵 | `spirit/type/object/textMap/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:16 UTC |
| 🔵 | `spirit/type/object/textKeyPage/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:16 UTC |
| 🔵 | `spirit/type/object/textAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:15 UTC |
| 🔵 | `spirit/type/object/testicleTimeLimitAsk/script.js` | 0.60 | 0.60 | Thursday, December 17, 2026, 22:15 UTC |
| 🔵 | `spirit/type/object/testicleSearchAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:14 UTC |
| 🔵 | `spirit/type/object/testicleRunAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:14 UTC |
| 🔵 | `spirit/type/object/testicleResultAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:13 UTC |
| 🔵 | `spirit/type/object/testicleRenameAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:13 UTC |
| 🔵 | `spirit/type/object/testiclePreferences/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 22:12 UTC |
| 🔵 | `spirit/type/object/testicleHoldAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:12 UTC |
| 🔵 | `spirit/type/object/testRow/script.js` | 0.80 | 0.50 | Thursday, December 17, 2026, 22:11 UTC |
| 🔵 | `spirit/type/object/testRenamed/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 22:11 UTC |
| 🔵 | `spirit/type/object/testHolder/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:10 UTC |
| 🔵 | `spirit/type/object/suiteVerdict/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 22:10 UTC |
| 🔵 | `spirit/type/object/suiteSearchAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:09 UTC |
| 🔵 | `spirit/type/object/subscribed/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 22:08 UTC |
| 🔵 | `spirit/type/object/subscribeAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:08 UTC |
| 🔵 | `spirit/type/object/streamKind/script.js` | 0.90 | 0.60 | Thursday, December 17, 2026, 22:07 UTC |
| 🔵 | `spirit/type/object/streamAsk/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 22:07 UTC |
| 🔵 | `spirit/type/object/started/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:06 UTC |
| 🔵 | `spirit/type/object/setNameAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:06 UTC |
| 🔵 | `spirit/type/object/setDescriptionAsk/script.js` | 0.60 | 0.60 | Thursday, December 17, 2026, 22:05 UTC |
| 🔵 | `spirit/type/object/setAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:05 UTC |
| 🔵 | `spirit/type/object/searchAsk/script.js` | 0.55 | 0.50 | Thursday, December 17, 2026, 22:04 UTC |
| 🔵 | `spirit/type/object/scriptSetAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:04 UTC |
| 🔵 | `spirit/type/object/scriptRow/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 22:03 UTC |
| 🔵 | `spirit/type/object/scriptJson/script.js` | 0.60 | 0.60 | Thursday, December 17, 2026, 22:03 UTC |
| 🔵 | `spirit/type/object/scriptFile/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 22:02 UTC |
| 🔵 | `spirit/type/object/scriptFact/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:02 UTC |
| 🔵 | `spirit/type/object/scriptAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:01 UTC |
| 🔵 | `spirit/type/object/script.js` | 0.80 | 0.60 | Thursday, December 17, 2026, 22:01 UTC |
| 🔵 | `spirit/type/object/saveAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 22:00 UTC |
| 🔵 | `spirit/type/object/runLimit/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 22:00 UTC |
| 🔵 | `spirit/type/object/runAllCancelled/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:59 UTC |
| 🔵 | `spirit/type/object/rowId/script.js` | 0.80 | 0.60 | Thursday, December 17, 2026, 21:59 UTC |
| 🔵 | `spirit/type/object/revoked/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:58 UTC |
| 🔵 | `spirit/type/object/responseFormat/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:57 UTC |
| 🔵 | `spirit/type/object/replyAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:57 UTC |
| 🔵 | `spirit/type/object/remoteNodes/script.js` | 0.80 | 0.60 | Thursday, December 17, 2026, 21:56 UTC |
| 🔵 | `spirit/type/object/remoteAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:56 UTC |
| 🔵 | `spirit/type/object/relayRow/script.js` | 0.60 | 0.60 | Thursday, December 17, 2026, 21:55 UTC |
| 🔵 | `spirit/type/object/relayRoll/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 21:55 UTC |
| 🔵 | `spirit/type/object/relayReceipt/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:54 UTC |
| 🔵 | `spirit/type/object/relayFace/script.js` | 0.90 | 0.80 | Thursday, December 17, 2026, 21:54 UTC |
| 🔵 | `spirit/type/object/relayDelivery/script.js` | 0.90 | 0.60 | Thursday, December 17, 2026, 21:53 UTC |
| 🔵 | `spirit/type/object/qAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:52 UTC |
| 🔵 | `spirit/type/object/publishAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:52 UTC |
| 🔵 | `spirit/type/object/publicKeyAsk/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:51 UTC |
| 🔵 | `spirit/type/object/providerSetAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:51 UTC |
| 🔵 | `spirit/type/object/providerRow/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:50 UTC |
| 🔵 | `spirit/type/object/providerAddAsk/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:50 UTC |
| 🔵 | `spirit/type/object/preferencesAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:49 UTC |
| 🔵 | `spirit/type/object/preferencesAnswer/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:49 UTC |
| 🔵 | `spirit/type/object/posted/script.js` | 0.90 | 0.60 | Thursday, December 17, 2026, 21:48 UTC |
| 🔵 | `spirit/type/object/postAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:47 UTC |
| 🔵 | `spirit/type/object/personaSetAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:47 UTC |
| 🔵 | `spirit/type/object/personaSearchAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:46 UTC |
| 🔵 | `spirit/type/object/personaRow/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:46 UTC |
| 🔵 | `spirit/type/object/personaAddAsk/script.js` | 0.60 | 0.60 | Thursday, December 17, 2026, 21:45 UTC |
| 🔵 | `spirit/type/object/person/script.js` | 0.90 | 0.60 | Thursday, December 17, 2026, 21:45 UTC |
| 🔵 | `spirit/type/object/peerbranchsearchRunAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:44 UTC |
| 🔵 | `spirit/type/object/payload/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:44 UTC |
| 🔵 | `spirit/type/object/pathAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:43 UTC |
| 🔵 | `spirit/type/object/offerSearchAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:43 UTC |
| 🔵 | `spirit/type/object/offerRow/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:42 UTC |
| 🔵 | `spirit/type/object/offerAddAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:42 UTC |
| 🔵 | `spirit/type/object/modelsAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:41 UTC |
| 🔵 | `spirit/type/object/modelSetAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:41 UTC |
| 🔵 | `spirit/type/object/modelSearchAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:40 UTC |
| 🔵 | `spirit/type/object/modelRow/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 21:40 UTC |
| 🔵 | `spirit/type/object/modelFillAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:39 UTC |
| 🔵 | `spirit/type/object/modelFill/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:39 UTC |
| 🔵 | `spirit/type/object/modelAddAsk/script.js` | 0.60 | 0.60 | Thursday, December 17, 2026, 21:38 UTC |
| 🔵 | `spirit/type/object/manifest/script.js` | 1.00 | 0.80 | Thursday, December 17, 2026, 21:38 UTC |
| 🔵 | `spirit/type/object/listenerAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:37 UTC |
| 🔵 | `spirit/type/object/leaveAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:36 UTC |
| 🔵 | `spirit/type/object/labelAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:36 UTC |
| 🔵 | `spirit/type/object/labSlot/script.js` | 0.80 | 0.50 | Thursday, December 17, 2026, 21:35 UTC |
| 🔵 | `spirit/type/object/labHandAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:35 UTC |
| 🔵 | `spirit/type/object/lab/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 21:34 UTC |
| 🔵 | `spirit/type/object/keyPathAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:34 UTC |
| 🔵 | `spirit/type/object/joinAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:33 UTC |
| 🔵 | `spirit/type/object/jobRunAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:33 UTC |
| 🔵 | `spirit/type/object/jobRunAnswer/script.js` | 0.95 | 0.80 | Thursday, December 17, 2026, 21:32 UTC |
| 🔵 | `spirit/type/object/jobRow/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:32 UTC |
| 🔵 | `spirit/type/object/jobPublished/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:32 UTC |
| 🔵 | `spirit/type/object/jobPage/script.js` | 0.90 | 0.60 | Thursday, December 17, 2026, 21:31 UTC |
| 🔵 | `spirit/type/object/jobGetAsk/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:30 UTC |
| 🔵 | `spirit/type/object/jobCancelAsk/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 21:30 UTC |
| 🔵 | `spirit/type/object/job/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:29 UTC |
| 🔵 | `spirit/type/object/idKeyPage/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 21:29 UTC |
| 🔵 | `spirit/type/object/idAsk/script.js` | 0.85 | 0.80 | Thursday, December 17, 2026, 21:28 UTC |
| 🔵 | `spirit/type/object/iconRow/script.js` | 0.60 | 0.60 | Thursday, December 17, 2026, 21:28 UTC |
| 🔵 | `spirit/type/object/iconAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:28 UTC |
| 🔵 | `spirit/type/object/heard/script.js` | 0.90 | 0.60 | Thursday, December 17, 2026, 21:27 UTC |
| 🔵 | `spirit/type/object/grantRow/script.js` | 0.80 | 0.50 | Thursday, December 17, 2026, 21:26 UTC |
| 🔵 | `spirit/type/object/grantPage/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:26 UTC |
| 🔵 | `spirit/type/object/grantKey/script.js` | 0.80 | 0.50 | Thursday, December 17, 2026, 21:25 UTC |
| 🔵 | `spirit/type/object/getAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:25 UTC |
| 🔵 | `spirit/type/object/gapsRunAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:24 UTC |
| 🔵 | `spirit/type/object/fstat/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:24 UTC |
| 🔵 | `spirit/type/object/fsSearchAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:23 UTC |
| 🔵 | `spirit/type/object/fileText/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:23 UTC |
| 🔵 | `spirit/type/object/fileRow/script.js` | 0.90 | 0.60 | Thursday, December 17, 2026, 21:22 UTC |
| 🔵 | `spirit/type/object/filePage/script.js` | 0.80 | 0.50 | Thursday, December 17, 2026, 21:22 UTC |
| 🔵 | `spirit/type/object/fetchAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:21 UTC |
| 🔵 | `spirit/type/object/faceableKey/script.js` | 0.80 | 0.50 | Thursday, December 17, 2026, 21:21 UTC |
| 🔵 | `spirit/type/object/faceableAsk/script.js` | 0.90 | 0.60 | Thursday, December 17, 2026, 21:20 UTC |
| 🔵 | `spirit/type/object/faceState/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:19 UTC |
| 🔵 | `spirit/type/object/faceLoginAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:19 UTC |
| 🔵 | `spirit/type/object/faceEventsAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:18 UTC |
| 🔵 | `spirit/type/object/faceCallAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:18 UTC |
| 🔵 | `spirit/type/object/faceAsk/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:17 UTC |
| 🔵 | `spirit/type/object/exposedSetAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:17 UTC |
| 🔵 | `spirit/type/object/exposedList/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 21:16 UTC |
| 🔵 | `spirit/type/object/eventKind/script.js` | 0.90 | 0.60 | Thursday, December 17, 2026, 21:16 UTC |
| 🔵 | `spirit/type/object/doc/script.js` | 0.70 | 0.40 | Thursday, December 17, 2026, 21:15 UTC |
| 🔵 | `spirit/type/object/deleteAsk/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:15 UTC |
| 🔵 | `spirit/type/object/debugState/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 21:14 UTC |
| 🔵 | `spirit/type/object/debugAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:14 UTC |
| 🔵 | `spirit/type/object/createAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:13 UTC |
| 🔵 | `spirit/type/object/contactSearchAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:13 UTC |
| 🔵 | `spirit/type/object/contactRow/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:12 UTC |
| 🔵 | `spirit/type/object/contactPage/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:12 UTC |
| 🔵 | `spirit/type/object/contactLink/script.js` | 0.60 | 0.40 | Thursday, December 17, 2026, 21:11 UTC |
| 🔵 | `spirit/type/object/contactLabelAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:11 UTC |
| 🔵 | `spirit/type/object/contactLabel/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:10 UTC |
| 🔵 | `spirit/type/object/contactKeep/script.js` | 0.80 | 0.50 | Thursday, December 17, 2026, 21:10 UTC |
| 🔵 | `spirit/type/object/contactForgotten/script.js` | 0.80 | 0.50 | Thursday, December 17, 2026, 21:09 UTC |
| 🔵 | `spirit/type/object/contactAddAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:09 UTC |
| 🔵 | `spirit/type/object/contactAcquired/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:08 UTC |
| 🔵 | `spirit/type/object/completion/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:08 UTC |
| 🔵 | `spirit/type/object/completeAsk/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 21:07 UTC |
| 🔵 | `spirit/type/object/complainAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:07 UTC |
| 🔵 | `spirit/type/object/cognitiveJob/script.js` | 0.80 | 0.70 | Thursday, December 17, 2026, 21:06 UTC |
| 🔵 | `spirit/type/object/cognitive/script.js` | 0.80 | 0.50 | Thursday, December 17, 2026, 21:06 UTC |
| 🔵 | `spirit/type/object/claimedSeat/script.js` | 0.80 | 0.50 | Thursday, December 17, 2026, 21:05 UTC |
| 🔵 | `spirit/type/object/claimAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:04 UTC |
| 🔵 | `spirit/type/object/cipherRotation/script.js` | 0.90 | 0.50 | Thursday, December 17, 2026, 21:04 UTC |
| 🔵 | `spirit/type/object/cardAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:03 UTC |
| 🔵 | `spirit/type/object/card/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 21:03 UTC |
| 🔵 | `spirit/type/object/bundleSearchAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:02 UTC |
| 🔵 | `spirit/type/object/bundleKey/script.js` | 0.80 | 0.50 | Thursday, December 17, 2026, 21:02 UTC |
| 🔵 | `spirit/type/object/bundleEntryKey/script.js` | 0.80 | 0.50 | Thursday, December 17, 2026, 21:01 UTC |
| 🔵 | `spirit/type/object/branchList/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 21:01 UTC |
| 🔵 | `spirit/type/object/blockAsk/script.js` | 0.60 | 0.60 | Thursday, December 17, 2026, 21:00 UTC |
| 🔵 | `spirit/type/object/appRow/script.js` | 0.80 | 0.50 | Thursday, December 17, 2026, 21:00 UTC |
| 🔵 | `spirit/type/object/appPage/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 20:59 UTC |
| 🔵 | `spirit/type/object/apiAnswer/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 20:59 UTC |
| 🔵 | `spirit/type/object/allowed/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 20:58 UTC |
| 🔵 | `spirit/type/object/agentReply/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 20:58 UTC |
| 🔵 | `spirit/type/object/agentJobFile/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 20:57 UTC |
| 🔵 | `spirit/type/object/addAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 20:57 UTC |
| 🔵 | `spirit/type/object/activeAsk/script.js` | 0.90 | 0.60 | Thursday, December 17, 2026, 20:56 UTC |
| 🔵 | `spirit/type/object/acquireAsk/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 20:55 UTC |
| 🔵 | `spirit/type/number/temperature/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 20:55 UTC |
| 🔵 | `spirit/type/number/probability/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 20:55 UTC |
| 🔵 | `spirit/type/number/integer/script.js` | 0.60 | 0.60 | Thursday, December 17, 2026, 20:54 UTC |
| 🔵 | `spirit/type/number/float/script.js` | 0.80 | 0.80 | Thursday, December 17, 2026, 20:54 UTC |
| 🔵 | `spirit/type/number/count/script.js` | 0.70 | 0.50 | Thursday, December 17, 2026, 20:53 UTC |
| 🔵 | `spirit/type/number/UTC/script.js` | 0.80 | 0.70 | Thursday, December 17, 2026, 20:53 UTC |
| 🔵 | `spirit/type/boolean/script.js` | 0.90 | 0.80 | Thursday, December 17, 2026, 20:52 UTC |
| 🔵 | `spirit/element/slider/script.js` | 0.70 | 0.60 | Thursday, December 17, 2026, 15:12 UTC |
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
| 🔵 | `spirit/time/script.js` | 1.00 | 0.80 | Thursday, December 17, 2026, 08:22 UTC |
| 🔵 | `spirit/testicle/hidden/script.js` | 0.60 | 0.50 | Thursday, December 17, 2026, 08:06 UTC |
| 🔵 | `spirit/testicle/headLessChrome/relayPreload/script.js` | 0.70 | 0.50 | Wednesday, December 16, 2026, 21:33 UTC |
| 🔵 | `spirit/shell/boot/script.js` | 0.80 | 0.80 | Wednesday, December 16, 2026, 21:28 UTC |
| 🔵 | `spirit/server/app/verbs/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 21:22 UTC |
| 🔵 | `spirit/fs/filter/live/script.js` | 0.85 | 0.80 | Wednesday, December 16, 2026, 20:16 UTC |
| 🔵 | `spirit/element/testicleWords/script.js` | 0.85 | 0.80 | Wednesday, December 16, 2026, 20:11 UTC |
| 🔵 | `spirit/element/tabContainer/script.js` | 0.90 | 0.70 | Wednesday, December 16, 2026, 20:06 UTC |
| 🔵 | `spirit/element/search/branch/detail/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 19:20 UTC |
| 🔵 | `spirit/element/row/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 19:09 UTC |
| 🔵 | `spirit/element/providerMark/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 19:08 UTC |
| 🔵 | `spirit/element/progressBar/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 19:07 UTC |
| 🔵 | `spirit/element/probabilitySlider/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 19:07 UTC |
| 🔵 | `spirit/element/joinSteps/script.js` | 0.60 | 0.50 | Wednesday, December 16, 2026, 18:59 UTC |
| 🔵 | `spirit/element/icon/script.js` | 0.60 | 0.60 | Wednesday, December 16, 2026, 18:56 UTC |
| 🔵 | `spirit/element/fstat/script.js` | 0.80 | 0.50 | Wednesday, December 16, 2026, 18:55 UTC |
| 🔵 | `spirit/element/fieldInput/script.js` | 0.80 | 0.60 | Wednesday, December 16, 2026, 18:55 UTC |
| 🔵 | `spirit/element/busyButton/script.js` | 0.70 | 0.50 | Wednesday, December 16, 2026, 18:50 UTC |
| 🔵 | `spirit/element/armingButton/script.js` | 0.85 | 0.60 | Wednesday, December 16, 2026, 18:48 UTC |
| 🔵 | `spirit/element/appInstaller/script.js` | 0.80 | 0.80 | Wednesday, December 16, 2026, 18:48 UTC |
| 🔵 | `spirit/console/script.js` | 0.80 | 0.70 | Wednesday, December 16, 2026, 18:42 UTC |
| 🔵 | `spirit/app/testicle/suite/script.js` | 0.90 | 0.70 | Wednesday, December 16, 2026, 18:33 UTC |
| 🔵 | `spirit/app/testicle/exposed/script.js` |  | 0.57 | Wednesday, December 16, 2026, 07:23 UTC |
| 🔵 | `spirit/app/testicle/dependency/script.js` |  | 0.50 | Wednesday, December 16, 2026, 07:13 UTC |
| 🔵 | `spirit/app/testicle/cognitive/job/gaps/element/script.js` |  | 0.63 | Wednesday, December 16, 2026, 07:12 UTC |
| 🔵 | `spirit/app/starter/element/script.js` |  | 0.50 | Wednesday, December 16, 2026, 07:09 UTC |
| 🔵 | `spirit/app/desk/type/string/word/script.js` |  | 0.63 | Tuesday, December 15, 2026, 08:51 UTC |
| 🔵 | `spirit/app/desk/type/string/statusTone/script.js` |  | 0.70 | Tuesday, December 15, 2026, 08:51 UTC |
| 🔵 | `spirit/app/desk/type/string/replyMode/script.js` |  | 0.67 | Tuesday, December 15, 2026, 08:51 UTC |
| 🔵 | `spirit/app/desk/type/string/paragraph/script.js` |  | 0.63 | Tuesday, December 15, 2026, 08:50 UTC |
| 🔵 | `spirit/app/desk/type/string/deskId/script.js` |  | 0.70 | Tuesday, December 15, 2026, 08:40 UTC |
| 🔵 | `spirit/app/desk/type/string/checkState/script.js` |  | 0.53 | Tuesday, December 15, 2026, 08:39 UTC |
| 🔵 | `spirit/app/desk/type/string/checkKind/script.js` |  | 0.72 | Tuesday, December 15, 2026, 08:39 UTC |
| 🔵 | `spirit/app/desk/type/string/chatScope/script.js` |  | 0.73 | Tuesday, December 15, 2026, 08:39 UTC |
| 🔵 | `spirit/app/desk/element/appHeader/script.js` |  | 0.67 | Tuesday, December 15, 2026, 08:35 UTC |
| 🔵 | `spirit/app/chat/type/string/chatWho/script.js` |  | 0.67 | Tuesday, December 15, 2026, 08:32 UTC |
| 🔵 | `spirit/app/chat/type/object/lineRef/script.js` |  | 0.58 | Tuesday, December 15, 2026, 08:32 UTC |
| 🔵 | `spirit/app/agent/answer/script.js` |  | 0.60 | Tuesday, December 15, 2026, 08:23 UTC |

## Red

Every other red, one row each, the most severe first. The ones in the table above are not listed again.

| | File | Severity | Red | Checked |
|---|---|---|---|---|
| ❌ | `spirit/app/testicle/engine/script.js` | 0.80 | `spirit/app/testicle/engine/test/script.js` the red count of the stream counts only rows of scripts that are on the disc: a red row of a script gone from the disc is not co | Sunday, December 20, 2026, 17:34 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.70 | `spirit/app/agent/server/test/script.js` the agent's row is in the appSelector's pane | Sunday, December 20, 2026, 10:33 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.70 | `spirit/app/testicle/lab/test/script.js` a held slot has a node up: a port that answers, and give ends it | Sunday, December 20, 2026, 11:52 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.70 | `spirit/app/testicle/lab/test/script.js` each hand answers a slot of its own, and give frees it and empties its folder | Sunday, December 20, 2026, 11:51 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.70 | `spirit/app/testicle/lab/test/script.js` reap takes back the slot of a holder whose process has ended, and leaves a living holder its slot | Sunday, December 20, 2026, 11:52 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.70 | `spirit/app/testicle/lab/test/script.js` restart keeps the folder and its files, starts a new process on a new port, and the old port is closed | Sunday, December 20, 2026, 11:52 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.70 | `spirit/testicle/run/none/script.js` no code skips node_modules by its own name: every walker reads spirit/path's VENDORED_FOLDERS | Sunday, December 20, 2026, 17:44 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.70 | `spirit/testicle/run/none/script.js` no tracked file of the repository names spirit/run/node_modules | Sunday, December 20, 2026, 17:44 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.70 | `spirit/testicle/run/none/script.js` none of them names the old run://test/, in code, comment or document | Sunday, December 20, 2026, 17:44 UTC |
| ❌ | `spirit/testicle/test/any/noFuckingGarbage/script.js` | 0.70 | `spirit/testicle/test/any/noFuckingGarbage/test/script.js` over the whole tree, with a script missing its own test, the check is red | Sunday, December 20, 2026, 10:15 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 0.60 | `spirit/app/testicle/engine/test/script.js` -node is handed node and none, never browser; -browser browser and none, never node | Sunday, December 20, 2026, 17:26 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.40 | `spirit/app/testicle/lab/test/script.js` a file whose path leaves the slot folder is refused bad-request and no slot stays held | Sunday, December 20, 2026, 11:52 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Sunday, December 20, 2026, 17:24 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Sunday, December 20, 2026, 17:44 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` the whole run starts no Chrome: it takes the one provided | Sunday, December 20, 2026, 09:48 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` the whole run starts one node | Sunday, December 20, 2026, 09:48 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` a change written into a row of true or false fields alone redraws the element that draws it | Sunday, December 20, 2026, 10:14 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` after the run the provided node answers again, its environment.json as it was | Sunday, December 20, 2026, 10:14 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` an element that declares a const outside any function is judged red for polluting the window | Sunday, December 20, 2026, 10:14 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` an element that declares a var outside any function is judged red for polluting the window | Sunday, December 20, 2026, 10:14 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` an element that watches a BRANCH whose interface other scripts asked 25 times before it asked itself mounts, and is red on could | Sunday, December 20, 2026, 10:14 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` every element after the hung script is judged, and its results stand in testicle from this run | Sunday, December 20, 2026, 10:14 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the first element's result stands in testicle while the run still goes | Sunday, December 20, 2026, 10:14 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the real tree holds no plant after the run: none of the planted paths is there | Sunday, December 20, 2026, 10:14 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the run ends by itself, within four minutes | Sunday, December 20, 2026, 10:14 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the same element asking the BRANCH's interface itself before the others mounts, and is green on could be judged | Sunday, December 20, 2026, 10:14 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the same element with every name inside its one function is judged green | Sunday, December 20, 2026, 10:14 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the whole run starts no Chrome: it takes the one provided | Sunday, December 20, 2026, 10:14 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the persona row made before the restart is there | Sunday, December 20, 2026, 10:34 UTC |
