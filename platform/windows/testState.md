# Test state: windows

## The files with the most severe reds

A red is a check that failed. Each row is one file: how many reds it has, and its most severe one. Severity is from 0 to 1, how much the check matters.

| | File | Reds | Highest severity | Its most severe red | Checked |
|---|---|---|---|---|---|
| ❌ | `spirit/testicle/scriptClassify/script.js` | 23 | 0.90 | `spirit/testicle/scriptClassify/test/script.js` the classifier starts one headless Chrome and one node before it classifies, and nothing it runs starts another: two app element | Sunday, December 20, 2026, 03:44 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 4 | 0.90 | `spirit/app/testicle/engine/test/script.js` in manual the ttl counts only the run in hand: two scripts changed and one suite pressed, no ttl heard above that suite's own ti | Saturday, December 19, 2026, 20:31 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 50 | 0.80 | `spirit/contact/faceHome/test/script.js` a star does not open it, because with no face of mine nothing opens | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/app/file/element/script.js` | 28 | 0.80 | `spirit/testicle/run/browser/script.js` every BRANCH it calls or watches, it required that BRANCH's interface itself, before the call or the watch | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 28 | 0.80 | `spirit/testicle/run/browser/script.js` every BRANCH it calls or watches, it required that BRANCH's interface itself, before the call or the watch | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/element/search/file/script.js` | 28 | 0.80 | `spirit/testicle/run/browser/script.js` every BRANCH it calls or watches, it required that BRANCH's interface itself, before the call or the watch | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 27 | 0.80 | `spirit/testicle/run/browser/script.js` every BRANCH it calls or watches, it required that BRANCH's interface itself, before the call or the watch | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 20 | 0.80 | `spirit/testicle/run/browser/script.js` every BRANCH it calls or watches, it required that BRANCH's interface itself, before the call or the watch | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 64 | 0.70 | `spirit/element/search/contact/detail/test/script.js` A blocked row offers a plain Unblock button and no Block button | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 44 | 0.70 | `spirit/element/search/testicle/test/script.js` tests of the planted scripts are set on the node | Saturday, December 19, 2026, 20:50 UTC |

**Written Sunday, December 20, 2026, 03:59 UTC on Andy Flinn, the Monster by publishdata at `05da6a3f4`, from this node's testicle.db; no suite was re-run.**

81953 tests, 81136 green, 817 red.

## Cognitive

A model's gaps in the documentation, not failing tests; they are not counted above.

### its documentation says what it does and what its test checks

Each file below does not pass this check: a language model read the script, its test and its documentation and found gaps. Confidence is how sure the model is, severity how much a gap matters, both from 0 to 1, the highest among the gaps of the file's latest run.

| | File | Highest confidence | Highest severity | Checked |
|---|---|---|---|---|
| 🔵 | `spirit/word/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 23:28 UTC |
| 🔵 | `spirit/type/string/wordSelect/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 23:26 UTC |
| 🔵 | `spirit/type/string/routeSelect/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 23:26 UTC |
| 🔵 | `spirit/type/string/relay/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 23:25 UTC |
| 🔵 | `spirit/type/string/labelSelect/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 23:25 UTC |
| 🔵 | `spirit/type/string/json/script.js` | 0.50 | 0.50 | Saturday, December 19, 2026, 23:24 UTC |
| 🔵 | `spirit/type/string/helper/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 23:24 UTC |
| 🔵 | `spirit/type/string/glyphSelect/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 23:23 UTC |
| 🔵 | `spirit/type/string/fileSelect/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 23:23 UTC |
| 🔵 | `spirit/type/string/file/scriptSelect/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 23:23 UTC |
| 🔵 | `spirit/type/string/file/script/testicle/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 23:22 UTC |
| 🔵 | `spirit/type/string/file/script/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 23:22 UTC |
| 🔵 | `spirit/type/string/descriptionSelect/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 23:21 UTC |
| 🔵 | `spirit/type/string/IDNewSelect/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 23:21 UTC |
| 🔵 | `spirit/type/string/IDNew/script.js` | 0.80 | 0.50 | Saturday, December 19, 2026, 23:20 UTC |
| 🔵 | `spirit/type/string/ID/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 23:20 UTC |
| 🔵 | `spirit/type/object/suiteWholeLabAsk/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 23:19 UTC |
| 🔵 | `spirit/type/object/suiteSetAsk/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 23:19 UTC |
| 🔵 | `spirit/trafficLog/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 23:18 UTC |
| 🔵 | `spirit/testicle/verbRequest/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 23:18 UTC |
| 🔵 | `spirit/testicle/testReport/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 23:17 UTC |
| 🔵 | `spirit/testicle/testModule/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 23:16 UTC |
| 🔵 | `spirit/testicle/test/node/testicleCheckRules/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 23:16 UTC |
| 🔵 | `spirit/testicle/test/node/placeRules/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 23:15 UTC |
| 🔵 | `spirit/testicle/test/browser/testiclePageRules/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 23:14 UTC |
| 🔵 | `spirit/testicle/test/browser/searchPageRules/script.js` | 0.70 | 0.70 | Saturday, December 19, 2026, 23:14 UTC |
| 🔵 | `spirit/testicle/test/browser/placeRules/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 23:13 UTC |
| 🔵 | `spirit/testicle/test/browser/pageRules/script.js` | 0.70 | 0.80 | Saturday, December 19, 2026, 23:13 UTC |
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
| 🔵 | `spirit/testicle/headLessChrome/script.js` | 0.95 | 1.00 | Saturday, December 19, 2026, 23:01 UTC |
| 🔵 | `spirit/server/script.js` | 0.95 | 0.90 | Saturday, December 19, 2026, 22:56 UTC |
| 🔵 | `spirit/limits/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 22:48 UTC |
| 🔵 | `spirit/element/workBench/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 22:48 UTC |
| 🔵 | `spirit/element/testicleSetting/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 22:47 UTC |
| 🔵 | `spirit/element/table/row/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:47 UTC |
| 🔵 | `spirit/element/table/persona/row/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 22:46 UTC |
| 🔵 | `spirit/element/table/persona/list/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 22:45 UTC |
| 🔵 | `spirit/element/table/model/row/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 22:45 UTC |
| 🔵 | `spirit/element/table/model/list/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:44 UTC |
| 🔵 | `spirit/element/table/list/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 22:44 UTC |
| 🔵 | `spirit/element/statusBox/script.js` | 0.80 | 0.50 | Saturday, December 19, 2026, 22:43 UTC |
| 🔵 | `spirit/element/search/testicle/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 22:43 UTC |
| 🔵 | `spirit/element/search/testicle/row/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 22:42 UTC |
| 🔵 | `spirit/element/search/testicle/list/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:42 UTC |
| 🔵 | `spirit/element/search/testicle/detail/script.js` | 0.85 | 0.70 | Saturday, December 19, 2026, 22:41 UTC |
| 🔵 | `spirit/element/search/suite/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 22:40 UTC |
| 🔵 | `spirit/element/search/suite/row/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:40 UTC |
| 🔵 | `spirit/element/search/suite/list/script.js` | 0.80 | 0.90 | Saturday, December 19, 2026, 22:39 UTC |
| 🔵 | `spirit/element/search/script/script.js` | 0.65 | 0.50 | Saturday, December 19, 2026, 22:39 UTC |
| 🔵 | `spirit/element/search/script/row/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 22:38 UTC |
| 🔵 | `spirit/element/search/script/detail/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 22:38 UTC |
| 🔵 | `spirit/element/search/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 22:37 UTC |
| 🔵 | `spirit/element/search/provider/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:36 UTC |
| 🔵 | `spirit/element/search/provider/row/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 22:35 UTC |
| 🔵 | `spirit/element/search/provider/offer/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:35 UTC |
| 🔵 | `spirit/element/search/provider/offer/row/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:34 UTC |
| 🔵 | `spirit/element/search/provider/offer/list/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:34 UTC |
| 🔵 | `spirit/element/search/provider/offer/detail/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:33 UTC |
| 🔵 | `spirit/element/search/provider/list/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:33 UTC |
| 🔵 | `spirit/element/search/provider/detail/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:32 UTC |
| 🔵 | `spirit/element/search/job/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 22:32 UTC |
| 🔵 | `spirit/element/search/job/row/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 22:31 UTC |
| 🔵 | `spirit/element/search/job/list/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 22:31 UTC |
| 🔵 | `spirit/element/search/job/detail/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 22:30 UTC |
| 🔵 | `spirit/element/search/icon/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:30 UTC |
| 🔵 | `spirit/element/search/icon/row/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:29 UTC |
| 🔵 | `spirit/element/search/icon/list/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:29 UTC |
| 🔵 | `spirit/element/search/grant/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 22:28 UTC |
| 🔵 | `spirit/element/search/grant/row/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:27 UTC |
| 🔵 | `spirit/element/search/grant/list/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 22:27 UTC |
| 🔵 | `spirit/element/search/grant/grantsPanel/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 22:26 UTC |
| 🔵 | `spirit/element/search/grant/detail/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:19 UTC |
| 🔵 | `spirit/element/search/file/tile/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 22:19 UTC |
| 🔵 | `spirit/element/search/file/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:18 UTC |
| 🔵 | `spirit/element/search/file/row/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:18 UTC |
| 🔵 | `spirit/element/search/file/list/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 22:17 UTC |
| 🔵 | `spirit/element/search/file/detail/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:17 UTC |
| 🔵 | `spirit/element/search/contact/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 22:16 UTC |
| 🔵 | `spirit/element/search/contact/row/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 22:15 UTC |
| 🔵 | `spirit/element/search/contact/list/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 22:14 UTC |
| 🔵 | `spirit/element/search/contact/detail/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:14 UTC |
| 🔵 | `spirit/element/search/bundle/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 22:13 UTC |
| 🔵 | `spirit/element/search/bundle/row/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:12 UTC |
| 🔵 | `spirit/element/search/bundle/list/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:12 UTC |
| 🔵 | `spirit/element/search/bundle/entry/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:11 UTC |
| 🔵 | `spirit/element/search/bundle/entry/row/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:10 UTC |
| 🔵 | `spirit/element/search/bundle/entry/list/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 22:10 UTC |
| 🔵 | `spirit/element/search/bundle/detail/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 22:09 UTC |
| 🔵 | `spirit/element/search/branch/verb/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 22:09 UTC |
| 🔵 | `spirit/element/search/branch/selector/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:08 UTC |
| 🔵 | `spirit/element/search/branch/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 22:07 UTC |
| 🔵 | `spirit/element/search/branch/row/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 22:07 UTC |
| 🔵 | `spirit/element/search/branch/list/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 22:06 UTC |
| 🔵 | `spirit/element/search/app/tile/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:06 UTC |
| 🔵 | `spirit/element/search/app/serverDEBUG/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:05 UTC |
| 🔵 | `spirit/element/search/app/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:05 UTC |
| 🔵 | `spirit/element/search/app/rowFormToggle/script.js` | 0.80 | 0.50 | Saturday, December 19, 2026, 22:04 UTC |
| 🔵 | `spirit/element/search/app/rowFormAppActive/script.js` | 0.70 | 0.80 | Saturday, December 19, 2026, 22:04 UTC |
| 🔵 | `spirit/element/search/app/row/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:03 UTC |
| 🔵 | `spirit/element/search/app/list/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:03 UTC |
| 🔵 | `spirit/element/search/app/detail/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 22:02 UTC |
| 🔵 | `spirit/element/search/app/changeAppLabel/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 22:02 UTC |
| 🔵 | `spirit/element/search/app/changeAppIcon/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:01 UTC |
| 🔵 | `spirit/element/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 22:01 UTC |
| 🔵 | `spirit/element/rowForm/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 22:00 UTC |
| 🔵 | `spirit/element/rotateKey/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 22:00 UTC |
| 🔵 | `spirit/element/panel/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 21:59 UTC |
| 🔵 | `spirit/element/oneShotJobElement/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 21:58 UTC |
| 🔵 | `spirit/element/nodeInfo/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 21:58 UTC |
| 🔵 | `spirit/element/monitor/value/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 21:57 UTC |
| 🔵 | `spirit/element/monitor/task/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 21:56 UTC |
| 🔵 | `spirit/element/monitor/job/uptime/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 21:55 UTC |
| 🔵 | `spirit/element/monitor/job/script.js` | 0.50 | 0.50 | Saturday, December 19, 2026, 21:55 UTC |
| 🔵 | `spirit/element/monitor/job/running/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 21:54 UTC |
| 🔵 | `spirit/element/monitor/job/memory/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 21:54 UTC |
| 🔵 | `spirit/element/monitor/job/delay/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 21:53 UTC |
| 🔵 | `spirit/element/monitor/job/cpu/script.js` | 0.80 | 0.50 | Saturday, December 19, 2026, 21:53 UTC |
| 🔵 | `spirit/element/monitor/job/connections/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 21:52 UTC |
| 🔵 | `spirit/element/joinList/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 21:52 UTC |
| 🔵 | `spirit/element/joinForm/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 21:52 UTC |
| 🔵 | `spirit/element/inviteForm/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 21:51 UTC |
| 🔵 | `spirit/element/introSpector/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 21:50 UTC |
| 🔵 | `spirit/element/faceForm/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 21:50 UTC |
| 🔵 | `spirit/element/cognitiveTab/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 21:49 UTC |
| 🔵 | `spirit/element/cognitiveJobEditor/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 21:48 UTC |
| 🔵 | `spirit/element/chatPane/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 21:47 UTC |
| 🔵 | `spirit/element/changeMyLabel/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 21:47 UTC |
| 🔵 | `spirit/element/changeMyDescription/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 21:46 UTC |
| 🔵 | `spirit/element/bundleEditor/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 21:46 UTC |
| 🔵 | `spirit/app/text/element/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 21:45 UTC |
| 🔵 | `spirit/app/testicle/element/script.js` | 1.00 | 1.00 | Saturday, December 19, 2026, 21:45 UTC |
| 🔵 | `spirit/app/provider/element/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 21:38 UTC |
| 🔵 | `spirit/app/monitor/element/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 21:38 UTC |
| 🔵 | `spirit/app/media/element/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 21:37 UTC |
| 🔵 | `spirit/app/join/element/script.js` | 0.70 | 0.50 | Saturday, December 19, 2026, 21:37 UTC |
| 🔵 | `spirit/app/job/element/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 21:36 UTC |
| 🔵 | `spirit/app/introspector/element/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 21:36 UTC |
| 🔵 | `spirit/app/info/element/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 21:35 UTC |
| 🔵 | `spirit/app/icons/element/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 21:35 UTC |
| 🔵 | `spirit/app/grants/element/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 21:34 UTC |
| 🔵 | `spirit/app/file/element/script.js` | 0.90 | 0.80 | Saturday, December 19, 2026, 21:34 UTC |
| 🔵 | `spirit/app/desk/element/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 21:32 UTC |
| 🔵 | `spirit/app/desk/element/deskDetails/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 21:32 UTC |
| 🔵 | `spirit/app/desk/element/desk/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 21:31 UTC |
| 🔵 | `spirit/app/contact/element/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 21:31 UTC |
| 🔵 | `spirit/app/chat/element/script.js` | 0.70 | 0.70 | Saturday, December 19, 2026, 21:30 UTC |
| 🔵 | `spirit/app/chat/element/contactLabel/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 21:30 UTC |
| 🔵 | `spirit/app/agent/element/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 21:29 UTC |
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
| 🔵 | `spirit/testicle/test/any/exposedRules/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 18:36 UTC |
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
| 🔵 | `spirit/testicle/scriptClassify/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 18:23 UTC |
| 🔵 | `spirit/testicle/scriptClassify/nodeLoad/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 18:22 UTC |
| 🔵 | `spirit/testicle/run/none/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 18:22 UTC |
| 🔵 | `spirit/testicle/run/node/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 18:21 UTC |
| 🔵 | `spirit/testicle/run/browser/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 18:20 UTC |
| 🔵 | `spirit/testicle/planter/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 18:20 UTC |
| 🔵 | `spirit/testicle/pageMount/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 18:19 UTC |
| 🔵 | `spirit/testicle/loadProbe/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 18:19 UTC |
| 🔵 | `spirit/testicle/labNodes/script.js` | 0.85 | 0.70 | Saturday, December 19, 2026, 18:18 UTC |
| 🔵 | `spirit/testicle/jobStream/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 18:18 UTC |
| 🔵 | `spirit/testicle/garbageArguments/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 18:16 UTC |
| 🔵 | `spirit/tempFolder/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 18:15 UTC |
| 🔵 | `spirit/streamSink/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 18:15 UTC |
| 🔵 | `spirit/streamBundle/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 18:14 UTC |
| 🔵 | `spirit/sseClient/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 18:14 UTC |
| 🔵 | `spirit/shell/seal/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 18:13 UTC |
| 🔵 | `spirit/server/app/script.js` | 0.99 | 0.95 | Saturday, December 19, 2026, 18:11 UTC |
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
| 🔵 | `spirit/relay/dump/script.js` | 0.95 | 0.80 | Saturday, December 19, 2026, 17:49 UTC |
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
| 🔵 | `spirit/nodeStore/script.js` | 0.90 | 0.60 | Saturday, December 19, 2026, 17:34 UTC |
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
| 🔵 | `spirit/console/command/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 16:44 UTC |
| 🔵 | `spirit/client/script.js` | 0.90 | 0.60 | Saturday, December 19, 2026, 16:44 UTC |
| 🔵 | `spirit/bundle/server/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:43 UTC |
| 🔵 | `spirit/bundle/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 16:42 UTC |
| 🔵 | `spirit/bundle/entry/server/script.js` | 0.70 | 0.80 | Saturday, December 19, 2026, 16:41 UTC |
| 🔵 | `spirit/bundle/entry/script.js` | 0.80 | 0.50 | Saturday, December 19, 2026, 16:41 UTC |
| 🔵 | `spirit/bundle/entry/client/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 16:40 UTC |
| 🔵 | `spirit/bundle/client/script.js` | 0.90 | 0.90 | Saturday, December 19, 2026, 16:40 UTC |
| 🔵 | `spirit/app/testicle/turn/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 16:39 UTC |
| 🔵 | `spirit/app/testicle/titleRename/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:39 UTC |
| 🔵 | `spirit/app/testicle/testicle/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 16:38 UTC |
| 🔵 | `spirit/app/testicle/testAll/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 16:38 UTC |
| 🔵 | `spirit/app/testicle/server/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 16:37 UTC |
| 🔵 | `spirit/app/testicle/scriptJsonClear/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 16:37 UTC |
| 🔵 | `spirit/app/testicle/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 16:36 UTC |
| 🔵 | `spirit/app/testicle/runLimit/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:35 UTC |
| 🔵 | `spirit/app/testicle/runAllResults/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:35 UTC |
| 🔵 | `spirit/app/testicle/rowsServed/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:34 UTC |
| 🔵 | `spirit/app/testicle/preferences/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 16:34 UTC |
| 🔵 | `spirit/app/testicle/pages/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:33 UTC |
| 🔵 | `spirit/app/testicle/lab/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 16:33 UTC |
| 🔵 | `spirit/app/testicle/job/run/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 16:32 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/times/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 16:31 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/scriptRecord/script.js` | 0.85 | 0.60 | Saturday, December 19, 2026, 16:31 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 16:30 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 16:30 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/client/script.js` | 0.50 | 0.60 | Saturday, December 19, 2026, 16:29 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.80 | 0.50 | Saturday, December 19, 2026, 16:29 UTC |
| 🔵 | `spirit/app/testicle/job/publishdata/agentReadme/script.js` | 0.80 | 0.80 | Saturday, December 19, 2026, 16:28 UTC |
| 🔵 | `spirit/app/testicle/job/headlessbrowser/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 16:27 UTC |
| 🔵 | `spirit/app/testicle/job/classify/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 16:27 UTC |
| 🔵 | `spirit/app/testicle/job/analyze/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 16:26 UTC |
| 🔵 | `spirit/app/testicle/engine/script.js` | 0.95 | 0.90 | Saturday, December 19, 2026, 16:26 UTC |
| 🔵 | `spirit/app/testicle/engine/repair/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 16:22 UTC |
| 🔵 | `spirit/app/testicle/engine/processes/script.js` | 0.80 | 0.70 | Saturday, December 19, 2026, 16:21 UTC |
| 🔵 | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.80 | 0.60 | Saturday, December 19, 2026, 16:21 UTC |
| 🔵 | `spirit/app/testicle/cognitive/job/gaps/judgedHash/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 16:20 UTC |
| 🔵 | `spirit/app/testicle/cognitive/job/gaps/client/script.js` | 0.60 | 0.50 | Saturday, December 19, 2026, 16:19 UTC |
| 🔵 | `spirit/app/testicle/cognitive/job/gaps/cgi/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 16:19 UTC |
| 🔵 | `spirit/app/testicle/client/script.js` | 0.90 | 0.70 | Saturday, December 19, 2026, 16:18 UTC |
| 🔵 | `spirit/app/server/script.js` | 0.70 | 0.60 | Saturday, December 19, 2026, 16:18 UTC |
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
| 🔵 | `spirit/app/desk/client/cacheRules/script.js` | 1.00 | 0.90 | Saturday, December 19, 2026, 14:45 UTC |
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
| 🔵 | `spirit/element/codeEditor/script.js` | 0.60 | 0.60 | Saturday, December 19, 2026, 05:32 UTC |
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
| 🔵 | `spirit/app/testicle/script/script.js` | 0.70 | 0.60 | Wednesday, December 16, 2026, 18:32 UTC |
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
| ❌ | `spirit/app/file/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` it mounts by itself on a bare page that loads spirit.js and then this file alone | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` nothing it runs throws | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` it mounts by itself on a bare page that loads spirit.js and then this file alone | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` nothing it runs throws | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` on the real stream, the node holds no face on that relay any more | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` owner.command from that face is refused, because the relay's word opens nothing | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` spirit.card through it is refused with no-face-here | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` spirit.contact.faceable from the face is refused even here, and the star stays | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` spirit.job.create of /bin/sh is still refused, starred or not | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` starring another relay from it is refused, and no star lands | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` taking its own star off from it is refused, and the star stays | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` the node holds no face on that relay any more | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` the relay has no star | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` the star put back opens nothing, because the face is gone, not hidden | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` with no faceable mark on the relay, a call from the face is refused and never reaches the door | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` with the star off again, the face draws none of the apps of the home desktop | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` with the star off, spirit.card through it is refused | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` it mounts by itself on a bare page that loads spirit.js and then this file alone | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` it mounts by itself on a bare page that loads spirit.js and then this file alone | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` nothing it runs throws | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` it mounts by itself on a bare page that loads spirit.js and then this file alone | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` nothing it runs throws | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` a member whose name holds a digit is allowed (Andy: "a function is allowed digits"): the script with base64 has that test verifi | Sunday, December 20, 2026, 03:42 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` a script in a folder whose name holds a digit gets a test of its own, "no folder of its path is named with a digit", at severity | Sunday, December 20, 2026, 03:42 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` a script in folders with no digit has that test verified, whatever the case of its members | Sunday, December 20, 2026, 03:42 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` a script that calls setImmediate as it loads, which a page lacks, is reported classifyable, told node-only and has its names han | Sunday, December 20, 2026, 03:42 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` a script that is never loaded (one under a test folder) is handed by exposed.set with the keys of its module.exports, read from  | Sunday, December 20, 2026, 03:42 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` a script that loads on the node and in a page has both loads' exposed names filed, joined, each once | Sunday, December 20, 2026, 03:42 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` a script that names one helper for the node and one for a page has both filed as its requires, though each load pulls in only on | Sunday, December 20, 2026, 03:42 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` a script whose names exist only once it is loaded (built by code, written nowhere in its text) has them handed by exposed.set fr | Sunday, December 20, 2026, 03:42 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` a server script that gives appServer.serve the verbs item.get and model.add has them handed by exposed.set as the exact spirit p | Sunday, December 20, 2026, 03:42 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` exposed.set is told the script as it was loaded: its name, the hash the node named for that file, and its size in bytes | Sunday, December 20, 2026, 03:42 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` testicle's scriptJson switch off: the node script classified again leaves its test/<name>.json as it was and has exposed.set tol | Sunday, December 20, 2026, 03:43 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` testicle's scriptJson switch on makes no difference to the classifier: the node script classified again leaves its test/<name>.j | Sunday, December 20, 2026, 03:43 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` the node script is reported classifyable and told node-only | Sunday, December 20, 2026, 03:42 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` the node script's members, cpus and pid, are handed to testicle by exposed.set as exact spirit paths: spirit.zzclassify.nodeside | Sunday, December 20, 2026, 03:42 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` the page script is handed to testicle by exposed.set with the names its page load answered, as exact spirit paths: spirit.zzclas | Sunday, December 20, 2026, 03:42 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` the page script is reported classifyable and told browser-only | Sunday, December 20, 2026, 03:42 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` the page script, which fails to load on the node, has the scripts its code names filed as its requires: its helper, named in a c | Sunday, December 20, 2026, 03:42 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.80 | `spirit/testicle/scriptClassify/test/script.js` the script that fails to load is reported not classifyable and told no class | Sunday, December 20, 2026, 03:42 UTC |
| ❌ | `spirit/api/openaichat/client/script.js` | 0.70 | `spirit/testicle/run/node/script.js` the node its runner hands it, with the apps of the scripts on, is the tree to require the scripts in | Saturday, December 19, 2026, 12:37 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.70 | `spirit/app/agent/test/script.js` no file names spirit/app/agent/api/ | Saturday, December 19, 2026, 12:49 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.70 | `spirit/app/agent/server/test/script.js` after the restart, the agent's tile opens the app | Saturday, December 19, 2026, 12:48 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.70 | `spirit/app/chat/engine/test/script.js` chats.search answers no chat at the start | Saturday, December 19, 2026, 21:11 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.70 | `spirit/app/chat/engine/test/script.js` its job spirit.app.chat is running | Saturday, December 19, 2026, 21:11 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.70 | `spirit/app/chat/engine/test/script.js` line.write answers seq 1, refused or pending, because nobody took it | Saturday, December 19, 2026, 21:11 UTC |
| ❌ | `spirit/app/desk/client/cacheRules/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` with no element installed, it does not pollute the window namespace: no name of its own lands on the window | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/desk/type/string/paragraphSelect/script.js` | 0.70 | `spirit/testicle/run/none/script.js` no script of the tree names spirit.type.string.line or spirit.type.string.lineSelect | Saturday, December 19, 2026, 12:30 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` it does not pollute the window namespace: no name of its own lands on the window | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` the page it is mounted on holds no name on the window but spirit | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.70 | `spirit/app/grants/element/test/script.js` a server's bundle is planted in the node's database | Saturday, December 19, 2026, 21:06 UTC |
| ❌ | `spirit/app/pullorigin/engine/script.js` | 0.70 | `spirit/app/pullorigin/engine/test/script.js` run with no argument it syncs the clone it lives in, and its line says ok | Saturday, December 19, 2026, 12:52 UTC |
| ❌ | `spirit/app/pushorigin/engine/script.js` | 0.70 | `spirit/app/pushorigin/engine/test/script.js` a clone is made with one commit its bare origin does not hold | Saturday, December 19, 2026, 21:14 UTC |
| ❌ | `spirit/app/server/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` with no element installed, it does not pollute the window namespace: no name of its own lands on the window | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` it does not pollute the window namespace: no name of its own lands on the window | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` the page it is mounted on holds no name on the window but spirit | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 0.70 | `spirit/app/testicle/engine/test/script.js` preferences answers one object, preferences: interactive true and scriptJson false by default | Sunday, December 20, 2026, 03:14 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.70 | `spirit/app/testicle/job/publishdata/cgi/test/script.js` a clean clone, behind origin by another clone commit outside platform/, publishes and exits 0 | Saturday, December 19, 2026, 20:58 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.70 | `spirit/app/testicle/job/publishdata/measure/test/script.js` rssOf answers 0 for a process that has ended | Saturday, December 19, 2026, 12:59 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/times/script.js` | 0.70 | `spirit/app/testicle/job/publishdata/times/test/script.js` read(4, 0, 0) answers the whole run, 100, and read(4, 4, 0) answers 0 | Saturday, December 19, 2026, 13:28 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.70 | `spirit/app/testicle/lab/test/script.js` a file whose path leaves the slot folder is refused bad-request and no slot stays held | Saturday, December 19, 2026, 20:54 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.70 | `spirit/app/testicle/lab/test/script.js` a hand with every slot held waits, and is answered the slot a give frees | Saturday, December 19, 2026, 20:54 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.70 | `spirit/app/testicle/lab/test/script.js` a held slot has a node up: a port that answers, and give ends it | Saturday, December 19, 2026, 20:55 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.70 | `spirit/app/testicle/lab/test/script.js` each hand answers a slot of its own, and give frees it and empties its folder | Saturday, December 19, 2026, 20:54 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.70 | `spirit/app/testicle/lab/test/script.js` reap takes back the slot of a holder whose process has ended, and leaves a living holder its slot | Saturday, December 19, 2026, 20:54 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.70 | `spirit/app/testicle/lab/test/script.js` restart keeps the folder and its files, starts a new process on a new port, and the old port is closed | Saturday, December 19, 2026, 20:55 UTC |
| ❌ | `spirit/app/testicle/pages/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` with no element installed, it does not pollute the window namespace: no name of its own lands on the window | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/rowsServed/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` with no element installed, it does not pollute the window namespace: no name of its own lands on the window | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/app/testicle/script.js` | 0.70 | `spirit/testicle/run/node/script.js` every broken call to its branch on /spirit is refused at the door with a 4xx and a code | Saturday, December 19, 2026, 15:36 UTC |
| ❌ | `spirit/app/testicle/testicle/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` with no element installed, it does not pollute the window namespace: no name of its own lands on the window | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/app/testicle/turn/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` with no element installed, it does not pollute the window namespace: no name of its own lands on the window | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/bundle/entry/server/script.js` | 0.70 | `spirit/bundle/entry/server/test/script.js` adding a wider entry takes out the narrower ones it covers | Saturday, December 19, 2026, 12:43 UTC |
| ❌ | `spirit/client/script.js` | 0.70 | `spirit/client/test/script.js` no file in the repo names a replaced way, neither running uncached nor the two-level desk branches | Saturday, December 19, 2026, 20:48 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.70 | `spirit/contact/faceHome/test/script.js` a real node has a real face, logged in | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.70 | `spirit/contact/faceHome/test/script.js` a real relay comes up | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.70 | `spirit/contact/faceHome/test/script.js` a relay whose owner mark is this node's key is joined and a face is set on it | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/script.js` | 0.70 | `spirit/contact/test/script.js` the one server, spirit/server/script.js, mounts the contact branch it finds in the fs cache as spirit.contact | Saturday, December 19, 2026, 19:38 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` it does not pollute the window namespace: no name of its own lands on the window | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` the page it is mounted on holds no name on the window but spirit | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` A node's detail draws no 😏 button and no star button, starred or not | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` A relay with no seat draws no 😏 button | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` A relay's detail draws its 😏 button as an arming button | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` A relay's detail draws the "Change My Label" block, its input holding the label this node gives the relay, as the node's relay r | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` A seated relay's contact detail draws its 😏 button as an arming button | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` Holding a relay's row in the cache, the detail draws the relay's details and does not ask for a person's row | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` On a face, a relay's contact detail draws no 😏 button | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` On a face, a relay's detail draws no 😏 button | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` On a faceable relay's row the same button asks the node to take 😏 away | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` The detail of a person named carol is drawn with her facts | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` The relay's Leave button is made by the arming button element | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` The relay's Restart button is made by the arming button element | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` a relay claiming this node says: "If you DID install this relay on a VPS and you DID set its DNS records" | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` a relay's label block has the same elements and classes as a person's | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` mounted with its key alone, no layer, it reads the row and draws it | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` on a faceable relay the same button takes 😏 away | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` two presses on the drawn Block block nobody without the element | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` two presses on the drawn Leave leave nothing without the element | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` two presses on the drawn Remove remove nothing without the element | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/row/script.js` | 0.70 | `spirit/element/search/contact/row/test/script.js` the provided node and a scratch face relay come up | Saturday, December 19, 2026, 20:48 UTC |
| ❌ | `spirit/element/search/file/detail/script.js` | 0.70 | `spirit/element/search/file/detail/test/script.js` it draws with fstat, which it loads itself | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/detail/script.js` | 0.70 | `spirit/element/search/file/detail/test/script.js` it shows the file's info: its MIME type and its size | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` it does not pollute the window namespace: no name of its own lands on the window | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` the page it is mounted on holds no name on the window but spirit | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/script.js` | 0.70 | `spirit/element/search/test/script.js` in a dropdown, a row published on its branch shows in the open list, the caller wiring nothing | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/script.js` | 0.70 | `spirit/element/search/test/script.js` in a pane, a row published on its branch shows in the open list, the caller wiring nothing | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/script/detail/script.js` | 0.70 | `spirit/element/search/script/detail/test/script.js` once script.get has answered, the suite search of that script shows below the title | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.70 | `spirit/element/search/suite/list/test/script.js` tests of alpha and beta are set, each in its own suite and in one general suite | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.70 | `spirit/element/search/suite/test/script.js` tests of alpha and beta are set, each in its own suite | Saturday, December 19, 2026, 19:40 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.70 | `spirit/element/search/testicle/detail/test/script.js` the test flips three times, passing, failing and passing, and another test of its suite is set | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.70 | `spirit/element/search/testicle/list/test/script.js` tests of the planted scripts are set on the node, alpha's flipping test set twice | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/grant/server/script.js` | 0.70 | `spirit/grant/server/test/script.js` add of spirit.fs, or a verb of it, grants it as any path | Saturday, December 19, 2026, 12:43 UTC |
| ❌ | `spirit/job/engine/script.js` | 0.70 | `spirit/job/engine/test/script.js` a client gets back what it kept of a node branch | Saturday, December 19, 2026, 20:53 UTC |
| ❌ | `spirit/job/engine/script.js` | 0.70 | `spirit/job/engine/test/script.js` a client gets back what it kept of the new branch | Saturday, December 19, 2026, 20:53 UTC |
| ❌ | `spirit/job/server/script.js` | 0.70 | `spirit/job/server/test/script.js` each job search lists is labelled with its id and its status, as get answers them | Saturday, December 19, 2026, 12:43 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.70 | `spirit/peer/server/test/script.js` two scratch nodes come up seated on one scratch relay, A its owner and B a member by A's invite | Saturday, December 19, 2026, 12:47 UTC |
| ❌ | `spirit/provider/script.js` | 0.70 | `spirit/provider/test/script.js` a row holds no spent and no spentSince | Saturday, December 19, 2026, 13:39 UTC |
| ❌ | `spirit/relay/server/script.js` | 0.70 | `spirit/relay/server/test/script.js` the relay serves /spirit/shell/boot/script.js as the node does | Saturday, December 19, 2026, 13:02 UTC |
| ❌ | `spirit/testicle/test/any/noFuckingGarbage/script.js` | 0.70 | `spirit/testicle/test/any/noFuckingGarbage/test/script.js` over the whole tree, with a script missing its own test, the check is red | Saturday, December 19, 2026, 12:51 UTC |
| ❌ | `spirit/testicle/test/any/oldNameRules/script.js` | 0.70 | `spirit/testicle/test/any/oldNameRules/test/script.js` a folder named backup in a planted repository is red for the backup rule | Saturday, December 19, 2026, 12:45 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.70 | `spirit/testicle/test/browser/pageRules/test/script.js` an element that declares a var outside any function is judged red for polluting the window | Saturday, December 19, 2026, 20:15 UTC |
| ❌ | `spirit/testicle/test/node/testicleCheckRules/script.js` | 0.70 | `spirit/testicle/test/node/testicleCheckRules/test/script.js` a script node can read passes "node --check" even if it throws when run, and one with a syntax error, or none there, is red | Saturday, December 19, 2026, 13:28 UTC |
| ❌ | `spirit/type/string/routeSelect/script.js` | 0.70 | `spirit/testicle/run/none/script.js` no script of the tree names spirit.type.string.line or spirit.type.string.lineSelect | Saturday, December 19, 2026, 14:56 UTC |
| ❌ | `spirit/api/openaichat/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:45 UTC |
| ❌ | `spirit/api/openaichat/proxy/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:45 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:45 UTC |
| ❌ | `spirit/api/openaichat/server/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:45 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:45 UTC |
| ❌ | `spirit/app/agent/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:45 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:45 UTC |
| ❌ | `spirit/app/agent/engine/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:45 UTC |
| ❌ | `spirit/app/agent/model/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:45 UTC |
| ❌ | `spirit/app/agent/persona/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/agent/row/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/chat/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/chat/element/contactLabel/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/chat/element/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/chat/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/chat/server/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/cognitivejob/element/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/contact/element/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/desk/client/cacheRules/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/desk/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/desk/element/deskDetails/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/desk/element/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/desk/engine/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/desk/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/desk/server/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:46 UTC |
| ❌ | `spirit/app/desk/type/string/box/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/desk/type/string/deskIdSelect/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/desk/type/string/paragraphSelect/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 12:30 UTC |
| ❌ | `spirit/app/desk/type/string/wordSelect/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.60 | `spirit/testicle/run/browser/script.js` mounted empty, every input and button it draws has a listener on itself or on a node between it and its box | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/icons/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/icons/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/info/element/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/introspector/element/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/job/element/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/join/element/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/monitor/element/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/provider/element/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/pullorigin/cgi/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/pullorigin/engine/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/pushorigin/cgi/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:47 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/pushorigin/engine/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/server/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/testicle/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/cgi/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/judgedHash/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.60 | `spirit/testicle/run/browser/script.js` mounted empty, every input and button it draws has a listener on itself or on a node between it and its box | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/testicle/engine/processes/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/testicle/engine/repair/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 0.60 | `spirit/app/testicle/engine/test/script.js` -node is handed node and none, never browser; -browser browser and none, never node | Sunday, December 20, 2026, 03:14 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/testicle/job/analyze/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/testicle/job/classify/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/testicle/job/headlessbrowser/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/agentReadme/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:48 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/scriptRecord/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/times/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/app/testicle/job/run/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/app/testicle/pages/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/app/testicle/preferences/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/app/testicle/rowsServed/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/app/testicle/runAllResults/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/app/testicle/runLimit/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/app/testicle/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/app/testicle/scriptJsonClear/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/app/testicle/server/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/app/testicle/testAll/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/app/testicle/testicle/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/app/testicle/titleRename/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/app/testicle/turn/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/app/text/element/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/bundle/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/bundle/entry/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/bundle/entry/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/bundle/entry/server/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/bundle/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/bundle/server/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:49 UTC |
| ❌ | `spirit/console/command/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:50 UTC |
| ❌ | `spirit/console/loop/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:50 UTC |
| ❌ | `spirit/contact/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:50 UTC |
| ❌ | `spirit/contact/engine/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:50 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:50 UTC |
| ❌ | `spirit/contact/hub/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:50 UTC |
| ❌ | `spirit/contact/nodePresence/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:50 UTC |
| ❌ | `spirit/contact/ownerBadge/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:50 UTC |
| ❌ | `spirit/contact/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:50 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:50 UTC |
| ❌ | `spirit/element/bundleEditor/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:50 UTC |
| ❌ | `spirit/element/changeMyDescription/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:50 UTC |
| ❌ | `spirit/element/changeMyLabel/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:50 UTC |
| ❌ | `spirit/element/chatPane/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:50 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.60 | `spirit/testicle/run/browser/script.js` mounted empty, every input and button it draws has a listener on itself or on a node between it and its box | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:50 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:50 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.60 | `spirit/testicle/run/browser/script.js` mounted empty, every input and button it draws has a listener on itself or on a node between it and its box | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:51 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:51 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:51 UTC |
| ❌ | `spirit/element/inviteForm/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:51 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:51 UTC |
| ❌ | `spirit/element/joinList/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:51 UTC |
| ❌ | `spirit/element/monitor/job/connections/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:51 UTC |
| ❌ | `spirit/element/monitor/job/cpu/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:51 UTC |
| ❌ | `spirit/element/monitor/job/delay/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:51 UTC |
| ❌ | `spirit/element/monitor/job/memory/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:51 UTC |
| ❌ | `spirit/element/monitor/job/running/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:51 UTC |
| ❌ | `spirit/element/monitor/job/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:51 UTC |
| ❌ | `spirit/element/monitor/job/uptime/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:51 UTC |
| ❌ | `spirit/element/monitor/task/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:51 UTC |
| ❌ | `spirit/element/monitor/value/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:51 UTC |
| ❌ | `spirit/element/nodeInfo/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:51 UTC |
| ❌ | `spirit/element/oneShotJobElement/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:52 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:52 UTC |
| ❌ | `spirit/element/rotateKey/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:52 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:52 UTC |
| ❌ | `spirit/element/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:52 UTC |
| ❌ | `spirit/element/search/app/changeAppIcon/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:52 UTC |
| ❌ | `spirit/element/search/app/changeAppLabel/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:52 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:52 UTC |
| ❌ | `spirit/element/search/app/list/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:52 UTC |
| ❌ | `spirit/element/search/app/row/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:52 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:52 UTC |
| ❌ | `spirit/element/search/app/rowFormToggle/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:52 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:52 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:52 UTC |
| ❌ | `spirit/element/search/app/tile/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:52 UTC |
| ❌ | `spirit/element/search/branch/list/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:53 UTC |
| ❌ | `spirit/element/search/branch/row/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:53 UTC |
| ❌ | `spirit/element/search/branch/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:53 UTC |
| ❌ | `spirit/element/search/branch/selector/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:53 UTC |
| ❌ | `spirit/element/search/branch/verb/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:53 UTC |
| ❌ | `spirit/element/search/bundle/detail/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:53 UTC |
| ❌ | `spirit/element/search/bundle/entry/list/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:53 UTC |
| ❌ | `spirit/element/search/bundle/entry/row/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:53 UTC |
| ❌ | `spirit/element/search/bundle/entry/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:53 UTC |
| ❌ | `spirit/element/search/bundle/list/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:53 UTC |
| ❌ | `spirit/element/search/bundle/row/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:53 UTC |
| ❌ | `spirit/element/search/bundle/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:53 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:53 UTC |
| ❌ | `spirit/element/search/contact/list/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:53 UTC |
| ❌ | `spirit/element/search/contact/row/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:54 UTC |
| ❌ | `spirit/element/search/contact/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:54 UTC |
| ❌ | `spirit/element/search/file/detail/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:54 UTC |
| ❌ | `spirit/element/search/file/list/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:54 UTC |
| ❌ | `spirit/element/search/file/row/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:54 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.60 | `spirit/testicle/run/browser/script.js` mounted empty, every input and button it draws has a listener on itself or on a node between it and its box | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:54 UTC |
| ❌ | `spirit/element/search/file/tile/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:54 UTC |
| ❌ | `spirit/element/search/grant/detail/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:54 UTC |
| ❌ | `spirit/element/search/grant/grantsPanel/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:54 UTC |
| ❌ | `spirit/element/search/grant/list/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:54 UTC |
| ❌ | `spirit/element/search/grant/row/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:55 UTC |
| ❌ | `spirit/element/search/grant/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:55 UTC |
| ❌ | `spirit/element/search/icon/list/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:40 UTC |
| ❌ | `spirit/element/search/icon/row/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:40 UTC |
| ❌ | `spirit/element/search/icon/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:40 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:40 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:40 UTC |
| ❌ | `spirit/element/search/job/row/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:40 UTC |
| ❌ | `spirit/element/search/job/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:40 UTC |
| ❌ | `spirit/element/search/provider/detail/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:40 UTC |
| ❌ | `spirit/element/search/provider/list/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:40 UTC |
| ❌ | `spirit/element/search/provider/offer/detail/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:40 UTC |
| ❌ | `spirit/element/search/provider/offer/list/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:40 UTC |
| ❌ | `spirit/element/search/provider/offer/row/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:40 UTC |
| ❌ | `spirit/element/search/provider/offer/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:40 UTC |
| ❌ | `spirit/element/search/provider/row/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:40 UTC |
| ❌ | `spirit/element/search/provider/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/element/search/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/element/search/script/detail/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/script/row/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/element/search/script/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/suite/row/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/element/search/testicle/row/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:14 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/element/table/list/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/element/table/model/list/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/element/table/model/row/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/element/table/persona/list/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/element/table/persona/row/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/element/table/row/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/element/testicleSetting/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/element/workBench/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/error/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/eventEngine/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/fs/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/fs/coreFiles/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/fs/fileSystem/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/fs/node/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/fs/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/fs/server/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:41 UTC |
| ❌ | `spirit/git/push/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/grant/auth/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/grant/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/grant/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/grant/server/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/introSpector/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/job/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/job/engine/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/job/joinstepsjob/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/job/peerbranchsearch/cgi/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/job/peerbranchsearch/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/job/peerbranchsearch/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/job/processjob/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/job/run/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/job/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/job/server/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/limits/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/listLimiter/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/net/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/net/fence/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/net/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/net/server/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/nodeCard/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/nodeSearches/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/nodeSettings/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/nodeStore/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/path/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/peer/arrivals/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/peer/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/peer/door/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/peer/file/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:42 UTC |
| ❌ | `spirit/peer/packet/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/peer/post/queue/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/peer/post/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/peer/relay/key/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/peer/relay/key/seal/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/peer/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/provider/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/provider/offer/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/provider/offer/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/provider/offer/server/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/provider/proxy/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/provider/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/provider/server/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/relay/client/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/relay/configHelper/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/relay/dump/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/relay/faceRoute/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/relay/invites/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/relay/limits/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/relay/peerRank/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/relay/presence/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/relay/processor/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/relay/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/relay/server/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/relay/status/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/relayAuth/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/relayRequest/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/relayUrl/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/router/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/seal/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/search/object/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/search/string/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/seenPeers/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/sendMail/mailgun/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/sendMail/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/server/app/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/server/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/shell/seal/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/sseClient/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/streamBundle/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/streamSink/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/tempFolder/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/testicle/garbageArguments/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/testicle/jobStream/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/testicle/labNodes/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/testicle/loadProbe/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/testicle/pageMount/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/testicle/planter/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Sunday, December 20, 2026, 03:12 UTC |
| ❌ | `spirit/testicle/scriptClassify/nodeLoad/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.60 | `spirit/testicle/scriptClassify/test/script.js` the classifier classifies a script as soon as its own load on the node is done, not after every handed script has loaded: handed | Sunday, December 20, 2026, 03:43 UTC |
| ❌ | `spirit/testicle/test/any/exposedRules/script.js` | 0.60 | `spirit/testicle/test/any/exposedRules/test/script.js` checks judges a script through testicle's filing on the node it runs with: a reach past what spirit/time exposes is red, its exp | Saturday, December 19, 2026, 17:34 UTC |
| ❌ | `spirit/testicle/verbRequest/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/trafficLog/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/type/object/suiteSetAsk/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/type/object/suiteWholeLabAsk/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/type/string/ID/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/type/string/IDNew/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/type/string/IDNewSelect/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/type/string/descriptionSelect/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:44 UTC |
| ❌ | `spirit/type/string/file/script/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:45 UTC |
| ❌ | `spirit/type/string/file/script/testicle/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:45 UTC |
| ❌ | `spirit/type/string/file/scriptSelect/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:45 UTC |
| ❌ | `spirit/type/string/fileSelect/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:45 UTC |
| ❌ | `spirit/type/string/glyphSelect/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:45 UTC |
| ❌ | `spirit/type/string/helper/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:45 UTC |
| ❌ | `spirit/type/string/json/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:45 UTC |
| ❌ | `spirit/type/string/labelSelect/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:45 UTC |
| ❌ | `spirit/type/string/relay/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:45 UTC |
| ❌ | `spirit/type/string/routeSelect/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 14:56 UTC |
| ❌ | `spirit/type/string/wordSelect/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:45 UTC |
| ❌ | `spirit/word/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it | Saturday, December 19, 2026, 20:45 UTC |
| ❌ | `spirit/app/testicle/script.js` | 0.50 | `spirit/testicle/run/node/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Saturday, December 19, 2026, 15:36 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.50 | `spirit/testicle/run/browser/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.50 | `spirit/testicle/run/browser/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.50 | `spirit/testicle/scriptClassify/test/script.js` no test sleeps on a fixed timer: every wait ends when what it waits for comes | Sunday, December 20, 2026, 03:44 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` a change written into what it watches redraws it | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` created once more and destroyed, it leaves no listener on window or document, no interval and no element on the page | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, it lets every subscription it made go | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, its box is empty | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every call it puts on the wire goes through spirit | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every file it asks for is there | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every pictograph it draws lies inside the icon element | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it keeps its height and its width when given far more than it holds | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it never grows its box, and the page never scrolls sideways | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it says no error on the console | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its searches are each made with a branch of the store, no rows of their own | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, every input it draws has a maxlength | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, no node of it carries margin, padding or gap in its style attribute, and no <style> block it adds sets them | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, the box it puts into its container declares a constraint: overflow not visible | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` the node answers its DEBUG page for it | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` a change written into what it watches redraws it | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` created once more and destroyed, it leaves no listener on window or document, no interval and no element on the page | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, it lets every subscription it made go | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, its box is empty | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every call it puts on the wire goes through spirit | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every file it asks for is there | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every pictograph it draws lies inside the icon element | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it keeps its height and its width when given far more than it holds | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it never grows its box, and the page never scrolls sideways | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it says no error on the console | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its searches are each made with a branch of the store, no rows of their own | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, every input it draws has a maxlength | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, no node of it carries margin, padding or gap in its style attribute, and no <style> block it adds sets them | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, the box it puts into its container declares a constraint: overflow not visible | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` the node answers its DEBUG page for it | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` a change written into what it watches redraws it | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` created once more and destroyed, it leaves no listener on window or document, no interval and no element on the page | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, it lets every subscription it made go | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, its box is empty | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every call it puts on the wire goes through spirit | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every pictograph it draws lies inside the icon element | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it keeps its height and its width when given far more than it holds | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it never grows its box, and the page never scrolls sideways | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its searches are each made with a branch of the store, no rows of their own | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, every input it draws has a maxlength | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, no node of it carries margin, padding or gap in its style attribute, and no <style> block it adds sets them | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, the box it puts into its container declares a constraint: overflow not visible | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/codeEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` a change written into what it watches redraws it | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` created once more and destroyed, it leaves no listener on window or document, no interval and no element on the page | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, it lets every subscription it made go | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, its box is empty | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every call it puts on the wire goes through spirit | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every file it asks for is there | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every pictograph it draws lies inside the icon element | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it keeps its height and its width when given far more than it holds | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it never grows its box, and the page never scrolls sideways | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it says no error on the console | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its searches are each made with a branch of the store, no rows of their own | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, every input it draws has a maxlength | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, no node of it carries margin, padding or gap in its style attribute, and no <style> block it adds sets them | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, the box it puts into its container declares a constraint: overflow not visible | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` the node answers its DEBUG page for it | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` a change written into what it watches redraws it | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` created once more and destroyed, it leaves no listener on window or document, no interval and no element on the page | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, it lets every subscription it made go | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, its box is empty | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every call it puts on the wire goes through spirit | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every file it asks for is there | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every pictograph it draws lies inside the icon element | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it keeps its height and its width when given far more than it holds | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it never grows its box, and the page never scrolls sideways | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it says no error on the console | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its searches are each made with a branch of the store, no rows of their own | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, every input it draws has a maxlength | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, no node of it carries margin, padding or gap in its style attribute, and no <style> block it adds sets them | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, the box it puts into its container declares a constraint: overflow not visible | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` the node answers its DEBUG page for it | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.40 | `spirit/element/search/suite/list/test/script.js` a drawn row follows its suite row: when a success is reported for it, the row shows "green" by itself | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.40 | `spirit/element/search/suite/list/test/script.js` when a failure is reported after that success, the same row shows "still red" by itself | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` a press of Change asks spirit.app.testicle.testicle.rename with the script, the suite, the old title and the typed one | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` a press of the detail's run button asks spirit.app.testicle.run for its script and suite | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` a refused rename says why below the forms, and the title line stays | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` after that flip, its row is the bold one, and the row it replaced is no longer bold | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` each column heading is aligned as the cells of its column | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` each row is drawn by the test row, with its result as an icon and its severity, and no title or file names | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` row 1 is a row form holding the title, with its run button on the right | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` row 2 reads ✏️, the word Title, the input, then its Change button | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` row 2, right under the title's run form, is the row form holding the title input | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` the current row, the newest flip, is drawn bold, and no older row is | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` the detail has a 🏃 run form with a run button for its script and suite | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` the detail shows its full script path and its full suite path | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` the detail's columns are Last run, then the test row's Result and Severity, with no Title, Script or Suite | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` the full script path and then the full suite path come under the limit form that follows the rename form | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` the title input holds the test's title and takes no more than 128 bytes | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/table/row/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every file it asks for is there | Saturday, December 19, 2026, 20:48 UTC |
| ❌ | `spirit/element/table/row/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it says no error on the console | Saturday, December 19, 2026, 20:48 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Saturday, December 19, 2026, 20:43 UTC |
| ❌ | `spirit/testicle/loadProbe/script.js` | 0.40 | `spirit/testicle/loadProbe/test/script.js` a script that throws is told as an error, with its message | Saturday, December 19, 2026, 13:39 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.40 | `spirit/testicle/scriptClassify/test/script.js` nothing is reported for a script it was not handed | Sunday, December 20, 2026, 03:42 UTC |
| ❌ | `spirit/testicle/scriptClassify/script.js` | 0.40 | `spirit/testicle/scriptClassify/test/script.js` the classifier handed three scripts runs to its end | Sunday, December 20, 2026, 03:42 UTC |
| ❌ | `spirit/testicle/test/any/oldNameRules/script.js` | 0.40 | `spirit/testicle/test/any/oldNameRules/test/script.js` a mixed-case folder in a planted repository is red for the names rule | Saturday, December 19, 2026, 12:45 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` the whole run starts no Chrome: it takes the one provided | Saturday, December 19, 2026, 19:41 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` the whole run starts one node | Saturday, December 19, 2026, 19:41 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` a change written into a row of true or false fields alone redraws the element that draws it | Saturday, December 19, 2026, 20:15 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` an element that declares a const outside any function is judged red for polluting the window | Saturday, December 19, 2026, 20:15 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the same element with every name inside its one function is judged green | Saturday, December 19, 2026, 20:15 UTC |
| ❌ | `spirit/type/string/helper/script.js` | 0.40 | `spirit/testicle/run/none/script.js` for every type file, ruleDescription() answers a short description of what isValid checks: a description of 1 to 128 bytes | Saturday, December 19, 2026, 21:25 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the persona row made before the restart is there | Saturday, December 19, 2026, 12:48 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` chat.read holds the line as written here, with seq 1 and its text, marked unsent | Saturday, December 19, 2026, 21:11 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` [Current Goal Only] is the only filter on by default | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` pressing [Current Goal Only] again turns both filters off | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` pressing [Current Goal Only] turns [Goals Only] off | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` pressing [Goals Only] turns [Current Goal Only] off | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` the List draws its filter buttons | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` the first search asks for the current goal alone | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` the page shows the current goal and its item when it opens | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` with [Current Goal Only] on, the List shows the current goal alone | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` with [Goals Only] on, the List shows the goals and no item | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` with [Goals Only] on, the search asks for every goal | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` with both filters off, the List shows every goal's items | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` a scratch node with its DEBUG on and a Chrome page are ready | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` before any test of the suite reports, the suite running alone shows the walker | Saturday, December 19, 2026, 21:22 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` a scratch node with its DEBUG on and a Chrome page are ready | Saturday, December 19, 2026, 20:46 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/cgi/test/script.js` after the publish, the clone's working tree is clean | Saturday, December 19, 2026, 20:58 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/cgi/test/script.js` after the publish, the other clone's file holds origin's version in the clone | Saturday, December 19, 2026, 20:58 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` a cgi app's run called from the face runs it | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` a relay for the stream is joined and a face is set on it | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` a third relay is joined and no face is asked for | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` at home the desktop shows Text Editor and Media Viewer | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` every app on the home desktop is on the starred face | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` owner.command from the face reaches the door | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` pressing that tile throws nothing in the page | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` spirit.contact.faceable at home puts the star on the relay's row | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` spirit.contact.faceable at home takes the star away | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` spirit.fs.save from the face writes the file | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the browser holds the login | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the face has its new name on the relay | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the face logs in | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the face logs in by the mailed token | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the face logs in there | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the first relay's star is taken off again | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the node holds a face on the relay | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the node joins it by its mail and sets a face | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the relay has made a face this node never asked for, and logged in to it | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the relay has sent this node its owner's report | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the star is put on at home | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the star is put on at home to check every app | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the star is taken off at home | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the star is taken off at home while the stream is open | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the stream opens and carries the node's file tree | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the tile of an app it shows is there to press | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` when starred, a first contact appears at home | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` when starred, a job runs and is deleted at home | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` when starred, spirit.contact.face on the relay it is called through is not refused by the face's rule | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` when starred, the bundle reaches the face | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` when starred, the join steps reach the face as the join news of the spirit job | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` when starred, the running job reaches the face | Sunday, December 20, 2026, 03:13 UTC |
| ❌ | `spirit/element/cognitiveTab/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` a scratch node with its DEBUG on and a Chrome page are ready | Saturday, December 19, 2026, 20:47 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the Agent's tile is gone, so it cannot be reopened | Saturday, December 19, 2026, 20:48 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` Change writes label to spirit/state/app/hearing/node.json | Saturday, December 19, 2026, 19:44 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` a changed icon reaches the bar, by the stream | Saturday, December 19, 2026, 19:44 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` a press back turns it on | Saturday, December 19, 2026, 19:44 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` a press turns the third form to 🔴, the words Activate Hearing face, and 🟢, and writes active false to node.json | Saturday, December 19, 2026, 19:44 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the first form shows the pencil, the word Icon and a Change button | Saturday, December 19, 2026, 19:44 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the panel shows the title bar and three forms | Saturday, December 19, 2026, 19:44 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the second form shows the pencil, the word Label, the box holding the label and a Change button | Saturday, December 19, 2026, 19:44 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the selector shows the app's icon | Saturday, December 19, 2026, 19:44 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the stream brings the new label to the row | Saturday, December 19, 2026, 19:44 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the title bar and the rows of the panel say the new label | Saturday, December 19, 2026, 19:44 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` with Hearing active and mounting a face only, the third form shows 🟢, the words Deactivate Hearing face, and 🔴 | Saturday, December 19, 2026, 19:44 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` with a face and a server the panel has no Allow row | Saturday, December 19, 2026, 19:44 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` with a face and a server, the row says Deactivate Hearing face and server | Saturday, December 19, 2026, 19:44 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` with a server alone, the row says Deactivate Hearing server | Saturday, December 19, 2026, 19:44 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` with no face the panel has no Allow row | Saturday, December 19, 2026, 19:44 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` A relay claiming this node is made faceable with the same 😏 button | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` A relay's detail sends its title to the layer it is drawn in | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` An invite's Revoke button is made by the arming button element | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` Each post to the relay goes through the node as a packet for that relay, in its envelope | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` Forget is an arming button here too | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` Forget is handed no api, and is in the page | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` Leave is handed no api: the button hears a click elsewhere itself | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` Pressing the armed Block button asks the node to block the row on screen | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` Pressing the armed Forget button asks the node to forget the row | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` Pressing the armed Leave button asks the node to leave this relay | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` Pressing the armed Remove button asks the node to remove this relay | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` Pressing the armed Restart button posts a restart to the relay's config and nothing else | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` Pressing the armed Revoke button posts to the relay a revoke of the invite named saint | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` Remove is handed no api: the button hears a click elsewhere itself | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` Restart is handed no api, and is in the page | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` Revoke is handed no api, and is in the page | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` The Block button is made by the arming button element | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` The Forget button is made by the arming button element | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` The armed Block button says "Block — press again" | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` The armed Forget button says nothing of seats or relays | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` The armed Leave button says "Press again to leave" | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` The armed Remove button says "Press again to remove" | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` The armed Restart button says "Restart? Every stream drops" | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` The armed Revoke button names the invite, saying "Revoke saint?" | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` The page closes once the node says the relay is removed | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` The page closes once the row is forgotten | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` The person's detail shows none of the inbound or outbound rate numbers | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` The relay's Remove button is made by the arming button element | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` The second press asks the node to make that relay faceable | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` The second press on a relay's 😏 button asks the node to make that relay faceable | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` a label typed there is sent as spirit.contact.label with the relay's key and the typed words | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` a press on the button alone sends nothing | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` a press on the button alone sends nothing: the arming button holds it | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` a relay that does not claim this node names who must be trusted, "says it is owned by" its owner | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` a verb the node refuses says its status and words | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` it is handed no api: the button hears a click elsewhere itself | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` it says what 😏 gives: a face there can run programs and change files on this machine | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` it shows no unanswered inbound, no inbound rate and no outbound rate | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` its run posts nothing to any relay, the one this node owns included: no seat is removed | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` the button stands in the page | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` 😏 on a relay claiming this node says that otherwise the relay is lying | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` 😏 on a relay not claiming this node says its owner and whoever holds the relay can run programs and change files here | Saturday, December 19, 2026, 20:51 UTC |
| ❌ | `spirit/element/search/contact/row/script.js` | 0.20 | `spirit/element/search/contact/row/test/script.js` Contacts opens, 📡 Relays is chosen, and the relay's row is pressed | Saturday, December 19, 2026, 20:48 UTC |
| ❌ | `spirit/element/search/contact/row/script.js` | 0.20 | `spirit/element/search/contact/row/test/script.js` a real node has a real face, logged in | Saturday, December 19, 2026, 20:48 UTC |
| ❌ | `spirit/element/search/contact/row/script.js` | 0.20 | `spirit/element/search/contact/row/test/script.js` the browser holds the login | Saturday, December 19, 2026, 20:48 UTC |
| ❌ | `spirit/element/search/contact/row/script.js` | 0.20 | `spirit/element/search/contact/row/test/script.js` the face's desktop is drawn with Contacts on it | Saturday, December 19, 2026, 20:48 UTC |
| ❌ | `spirit/element/search/contact/row/script.js` | 0.20 | `spirit/element/search/contact/row/test/script.js` the relay is starred at home, so its face is whole | Saturday, December 19, 2026, 20:48 UTC |
| ❌ | `spirit/element/search/contact/row/script.js` | 0.20 | `spirit/element/search/contact/row/test/script.js` the relay's panel is not the person's page | Saturday, December 19, 2026, 20:48 UTC |
| ❌ | `spirit/element/search/contact/row/script.js` | 0.20 | `spirit/element/search/contact/row/test/script.js` the relay's panel opens with its folds | Saturday, December 19, 2026, 20:48 UTC |
| ❌ | `spirit/element/search/file/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` a scratch node with its DEBUG on and a Chrome page are ready | Saturday, December 19, 2026, 20:20 UTC |
| ❌ | `spirit/element/search/script.js` | 0.20 | `spirit/element/search/test/script.js` in a dropdown, a row the published list no longer holds leaves the open list | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/script.js` | 0.20 | `spirit/element/search/test/script.js` in a pane, a row the published list no longer holds leaves the open list | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/script.js` | 0.20 | `spirit/element/search/test/script.js` once loaded, with nothing preloaded, it draws and ranks: typing ze puts zed first | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` a row pressed is handed to pick, by its key | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` a script no suite row concerns, delta, never planted, says no suite concerns it | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` a suite row written for the script shows by itself | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` as a dropdown, it shows its placeholder in its field | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` destroy leaves its container empty | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` each row shows its suite as testicleWords names it and its status, the server's word | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` it lists each suite once | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` it lists no suite row of another script | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` it lists the script's own suite rows: its own test and the general suite | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` its columns are the run button first with no sort, then Suite and Status, each a sort trigger | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` its rows are sorted by suite, ascending | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` with no script, it lists every suite, each once: the general suite of both scripts once | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` as a dropdown, its all words are handed on: the field shows them | Saturday, December 19, 2026, 19:40 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` as a dropdown, its placeholder is handed on: the field shows it | Saturday, December 19, 2026, 19:40 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` create appends its own root to the container and answers it | Saturday, December 19, 2026, 19:40 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` destroy lets its list go: a suite row written after draws nothing | Saturday, December 19, 2026, 19:40 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` destroy takes its root out of the container | Saturday, December 19, 2026, 19:40 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` it loads its own list, spirit/element/search/suite/list/script.js | Saturday, December 19, 2026, 19:40 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` its list in its root shows the suites of the script it is given, and of no other | Saturday, December 19, 2026, 19:40 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` its pick is handed on: a row chosen in the dropdown is handed to it, by its key | Saturday, December 19, 2026, 19:40 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` a flip set on the node shows at the top with no press | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` a test with no row says so | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` below the title, every row of the test shows, current or not, the newest flip first | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` destroy leaves its container empty | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` each row shows the date it last ran | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` no row of another test of the same suite shows | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` once the detail is destroyed, a flip set on the node draws nothing in its container | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` the detail's title line is the test's title in full | Saturday, December 19, 2026, 20:19 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` 150 more passing tests of beta are set on the node | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` a row pressed is handed to pick, by its key | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` a row shows its result as an icon, its title, and its script and suite as testicleWords names them | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` a script chosen narrows the rows to that script's tests | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` a test flipped on the node while the list is open shows once, by its new current row | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` a test set on the node shows in the list with no press | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` destroy leaves its container empty | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` it has five columns in the order result, severity, title, script and suite, every one a sort trigger | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` it has two selectors, the script selector first, the suite selector second, each a dropdown showing all | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` it lists each test once, by its current row alone | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` opened, it shows the reds of every script, the most severe first, and no success | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` opened, red is on and green is off | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` pressing green turns both filters on | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` pressing red again turns both filters on again | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` the script selector leaves out vendored files and runners: codeMirror shows only the loader, testicle/run no runner | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` the script selector lists production scripts only: no test, no other kind of file | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` with a script chosen, the suite selector lists that script's suites alone | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` with green alone and words typed, it asks the search with no from, so no answer comes in parts | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` with no script chosen, a suite chosen shows that suite's tests of every script | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` with red off and green on, only the successes show | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` with red off, a press on green leaves it on: both off is refused | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` with the script unselected again, every script's tests show | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` with the suite unselected again, every suite shows | Saturday, December 19, 2026, 20:49 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a press on the header of the result sorts the failures and the successes apart, a second press the other way | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a press on the script header sorts the rows by it, a second press the other way | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a press on the severity header sorts the rows by it, a second press the other way | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a press on the suite header sorts the rows by it, a second press the other way | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a press on the title header sorts the rows by it, a second press the other way | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a script chosen narrows the rows to that script's tests | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a suite chosen narrows the rows to that suite's tests | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a suite chosen with no script shows that suite's tests of every script | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a test set on the node shows in the list with no press | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` both filters are on again | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` destroy leaves its container empty | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` each row has five columns | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` every one of its five column headers is a sort trigger | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` green is pressed, and both filters are on | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` hovering over a script name shows its full name | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` hovering over a suite name shows its full name | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` it has the filters red and green, both on once green was pressed | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` it has two selectors, the script selector first, the suite selector second, each a dropdown | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` it lists each test once, by its current row alone | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the cells of each planted row can be read | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the fifth column is the suite as testicleWords names it | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the first column is the result as an icon: ❌ for a failure, ✅ for a success | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the fourth column is the script as testicleWords names it | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the list draws the planted tests | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the script selector lists production scripts only: no test, no other kind of file | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the second column is the severity with two decimals, 0.00 and 1.00 too | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the third column is the title, shown in full | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` typed words show the tests they find, the best match first | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` when opened, it shows reds only, the most severe first | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` when opened, it shows the reds, every one of gamma's 2, in its one answer | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` when opened, red is on and green is off | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with a script chosen, the suite selector lists that script's suites | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with green off and red on, only the failures show | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with no script chosen, a suite of two scripts is listed once | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with no script chosen, every script's tests show | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with no script chosen, the suite selector lists the suites of every script | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with red off and green on, only the successes show | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with red off, a press on green leaves it on: both off is refused | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with red off, a press on red leaves it on: both off is refused | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with the script unselected again, every script's tests show | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with the suite unselected again, every suite of the script shows | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with the suite unselected and no script chosen, every script's tests show again | Saturday, December 19, 2026, 20:50 UTC |
| ❌ | `spirit/fs/server/script.js` | 0.20 | `spirit/fs/server/test/script.js` the provided node's tree holds an app zzKept whose manifest turns intrinsic true and back, and its face's core flag is read afte | Saturday, December 19, 2026, 14:03 UTC |
| ❌ | `spirit/fs/server/script.js` | 0.20 | `spirit/fs/server/test/script.js` with its manifest changed back to intrinsic false, zzKept's face comes without the core flag again | Saturday, December 19, 2026, 14:03 UTC |
| ❌ | `spirit/fs/server/script.js` | 0.20 | `spirit/fs/server/test/script.js` with its manifest changed to intrinsic true, zzKept's face comes with the core flag | Saturday, December 19, 2026, 14:03 UTC |
| ❌ | `spirit/fs/server/script.js` | 0.20 | `spirit/fs/server/test/script.js` zzKept's face, of an app whose manifest says intrinsic false, comes without the core flag | Saturday, December 19, 2026, 14:03 UTC |
| ❌ | `spirit/job/engine/script.js` | 0.20 | `spirit/job/engine/test/script.js` the crashed run's job says its non-zero exit code | Sunday, December 20, 2026, 03:44 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` B, granted spirit by A, asking A for spirit.subscribe is refused | Saturday, December 19, 2026, 12:47 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` B, granted spirit.peer by A, asking A for spirit.peer.post is refused | Saturday, December 19, 2026, 12:47 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` a card asked of B answers 202 with the post's hash, a string | Saturday, December 19, 2026, 12:47 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` a post to B answers 202 with its hash before its delivered event is on A's stream | Saturday, December 19, 2026, 12:47 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` every event of the post names its queue, the scratch relay's url, and carries its queue's count of posts, a number | Saturday, December 19, 2026, 12:47 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` the card post's delivered event carries B's card, signed by B, as its text | Saturday, December 19, 2026, 12:47 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` the card post's life on A's stream is accepted, try 1, delivered, in that order | Saturday, December 19, 2026, 12:47 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` the post's delivered event carries no text, B's receipt being empty | Saturday, December 19, 2026, 12:47 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` the post's life on A's stream is accepted, try 1, delivered, in that order | Saturday, December 19, 2026, 12:47 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.20 | `spirit/peer/server/test/script.js` with B stopped, a post to B with patienceMs 3000 answers 202 and ends expired, 3 to 6 s after it was accepted | Saturday, December 19, 2026, 12:47 UTC |
| ❌ | `spirit/testicle/test/browser/testiclePageRules/script.js` | 0.20 | `spirit/testicle/test/browser/testiclePageRules/test/script.js` the planted repositories are git trees | Saturday, December 19, 2026, 12:42 UTC |
