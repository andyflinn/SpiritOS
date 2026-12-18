# Test state: ubuntu

## The files with the most severe reds

A red is a check that failed. Each row is one file: how many reds it has, and its most severe one. Severity is from 0 to 1, how much the check matters.

| | File | Reds | Highest severity | Its most severe red | Checked |
|---|---|---|---|---|---|
| ❌ | `spirit/server/script.js` | 103 | 0.90 | `spirit/server/test/script.js` a node started with --no-debug refuses spirit.debug turning debug on, and a read still answers debug false | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 91 | 0.90 | `spirit/app/testicle/element/test/script.js` the run panel as drawn: the button of the one gaps job named Gaps beside Run all, and no dropdown, no select, no field to choose | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 9 | 0.90 | `spirit/app/testicle/engine/test/script.js` a publishdata job that holds the labs and is cancelled: testicle clears labsHeld, so its engine starts work again; the mode is l | Wednesday, December 16, 2026, 08:54 UTC |
| ❌ | `spirit/zz/code.js` | 8 | 0.81 | `spirit/testicle/run/none/script.js` a product script is called <name>/script.js | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/app/manager/script.js` | 71 | 0.80 | `spirit/app/manager/test/script.js` a plain GET does not hand it over | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 65 | 0.80 | `spirit/app/agent/run/test/script.js` json true, the model is asked for JSON: its request carries response_format of type json_object | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 52 | 0.80 | `spirit/testicle/run/browser/script.js` every BRANCH it calls or watches, it required that BRANCH's interface itself, before the call or the watch | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/script.js` | 52 | 0.80 | `spirit/test/script.js` a stream with no event for 5 s is reset, and the page opens a new one by itself | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 48 | 0.80 | `spirit/contact/faceHome/test/script.js` a star does not open it, because with no face of mine nothing opens | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 47 | 0.80 | `spirit/app/grants/element/test/script.js` the node refuses the delete of a server's bundle at the door, with a code | Friday, December 18, 2026, 07:17 UTC |

**Written Friday, December 18, 2026, 08:53 UTC on andy-ubuntu by publishdata at `6eb8e01c5`, from this node's testicle.db; no suite was re-run.**

45003 tests, 42286 green, 2717 red.

## Cognitive

A model's gaps in the documentation, not failing tests; they are not counted above.

none

## Red

Every other red, one row each, the most severe first. The ones in the table above are not listed again.

| | File | Severity | Red | Checked |
|---|---|---|---|---|
| ❌ | `spirit/app/testicle/engine/script.js` | 0.90 | `spirit/app/testicle/engine/test/script.js` after that cancel a second publishdata run can hold the labs again and a second cancel clears them again | Wednesday, December 16, 2026, 08:54 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 0.90 | `spirit/app/testicle/engine/test/script.js` during a Run All the job of the suite run carries an eta in its row, within the sum of the suites' last times, and it never rise | Wednesday, December 16, 2026, 08:52 UTC |
| ❌ | `spirit/server/script.js` | 0.90 | `spirit/server/test/script.js` a node started without --no-debug still turns debug on when asked | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.90 | `spirit/server/test/script.js` a verb behind authVerb whose store throws is answered with the thrown message in extra.why, the code store-unavailable kept: the | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.80 | `spirit/app/chat/engine/test/script.js` K may never call spirit.app.chatclerver.line.receive | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.80 | `spirit/app/icons/cgi/test/script.js` a page writing spirit/state/app/icons/data/iconSet.json itself is refused, and the set stands | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/job/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/join/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.80 | `spirit/app/manager/test/script.js` app.active refuses .., the folder above | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.80 | `spirit/app/manager/test/script.js` app.active refuses ../evil, a path up | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.80 | `spirit/app/manager/test/script.js` app.active refuses monitor/../../evil, a path out | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.80 | `spirit/app/manager/test/script.js` app.icon refuses ../evil, a path up | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.80 | `spirit/app/manager/test/script.js` app.label refuses ../evil, a path up | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.80 | `spirit/app/manager/test/script.js` none of the refused keys wrote anything | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/monitor/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/provider/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/cgi/script.js` | 0.80 | `spirit/app/pullorigin/cgi/test/script.js` the clone its cgi script stands in is that scratch clone, not the repo | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` every BRANCH it calls or watches, it required that BRANCH's interface itself, before the call or the watch | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` it mounts by itself on a bare page that loads spirit.js and then this file alone | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` nothing it runs throws | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` every BRANCH it calls or watches, it required that BRANCH's interface itself, before the call or the watch | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` it mounts by itself on a bare page that loads spirit.js and then this file alone | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` nothing it runs throws | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/cgi/script.js` | 0.80 | `spirit/app/pushorigin/cgi/test/script.js` the clone its cgi script stands in is that scratch clone, not the repo | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` every BRANCH it calls or watches, it required that BRANCH's interface itself, before the call or the watch | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` it mounts by itself on a bare page that loads spirit.js and then this file alone | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` nothing it runs throws | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` every BRANCH it calls or watches, it required that BRANCH's interface itself, before the call or the watch | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` it mounts by itself on a bare page that loads spirit.js and then this file alone | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` nothing it runs throws | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/starter/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` every BRANCH it calls or watches, it required that BRANCH's interface itself, before the call or the watch | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/starter/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/app/testicle/element/test/script.js` Clear generated info is a rowForm like the Run rows: an icon, a line of words saying what it clears, and the button, all in one  | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` every BRANCH it calls or watches, it required that BRANCH's interface itself | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` it mounts by itself on a bare page that loads spirit.js and then this file alone | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` nothing it runs throws | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/engine/processes/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/engine/repair/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/exposed/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Thursday, December 17, 2026, 19:58 UTC |
| ❌ | `spirit/app/testicle/exposed/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/job/analyze/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/job/classify/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/job/headlessbrowser/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/agentReadme/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/client/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Thursday, December 17, 2026, 19:59 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/client/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Thursday, December 17, 2026, 19:59 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/scriptRecord/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/times/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/job/run/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/lab/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/pages/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/preferences/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/rowsServed/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/runAllResults/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/runLimit/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Thursday, December 17, 2026, 19:59 UTC |
| ❌ | `spirit/app/testicle/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` with no element installed, nothing it runs throws | Tuesday, December 15, 2026, 06:01 UTC |
| ❌ | `spirit/app/testicle/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/script/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Thursday, December 17, 2026, 19:59 UTC |
| ❌ | `spirit/app/testicle/script/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/scriptJsonClear/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/server/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/suite/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Thursday, December 17, 2026, 19:59 UTC |
| ❌ | `spirit/app/testicle/suite/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/testAll/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/testicle/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/titleRename/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/testicle/turn/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/app/text/element/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` mounted alone with its app's server on, it loaded its own app's script.js and client/script.js | Thursday, December 17, 2026, 19:59 UTC |
| ❌ | `spirit/app/text/element/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/bundle/client/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/bundle/entry/client/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/bundle/entry/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/bundle/entry/server/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/bundle/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/bundle/server/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/client/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` with no element installed, nothing it runs throws | Tuesday, December 15, 2026, 06:06 UTC |
| ❌ | `spirit/client/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/console/command/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/console/loop/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/console/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/contact/client/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/contact/engine/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` on the real stream, the node holds no face on that relay any more | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` owner.command from that face is refused, because the relay's word opens nothing | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` spirit.card through it is refused with no-face-here | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` spirit.contact.faceable from the face is refused even here, and the star stays | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` spirit.job.create of /bin/sh is still refused, starred or not | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` starring another relay from it is refused, and no star lands | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` taking its own star off from it is refused, and the star stays | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` the node holds no face on that relay any more | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` the star put back opens nothing, because the face is gone, not hidden | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` with no faceable mark on the relay, a call from the face is refused and never reaches the door | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` with the star off again, the face draws none of the apps of the home desktop | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/contact/faceHome/test/script.js` with the star off, spirit.card through it is refused | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/contact/hub/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/contact/nodePresence/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/contact/ownerBadge/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/contact/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/contact/server/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/element/appInstaller/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/element/chatPane/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` every BRANCH it calls or watches, it required that BRANCH's interface itself | Tuesday, December 15, 2026, 06:09 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` every BRANCH it calls or watches, it required that BRANCH's interface itself | Tuesday, December 15, 2026, 06:10 UTC |
| ❌ | `spirit/element/markdownIt/lib/markdown-it.umd.min.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/element/mdViewer/script.js` | 0.80 | `spirit/element/mdViewer/test/script.js` it takes all the room its container gives, however short its text: in a column container its box reaches the bottom and the righ | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/mdViewer/script.js` | 0.80 | `spirit/element/mdViewer/test/script.js` it takes all the room its container gives, however short its text: in a row container its box reaches the bottom and the right e | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/job/uptime/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` every BRANCH it calls or watches, it required that BRANCH's interface itself | Tuesday, December 15, 2026, 06:11 UTC |
| ❌ | `spirit/element/oneShotJobElement/script.js` | 0.80 | `spirit/element/oneShotJobElement/test/script.js` an app whose run takes only optional arguments, the types named with a trailing ?, is drawn a Run button and no field: it is a b | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` every BRANCH it calls or watches, it required that BRANCH's interface itself | Tuesday, December 15, 2026, 06:15 UTC |
| ❌ | `spirit/element/search/icon/list/script.js` | 0.80 | `spirit/element/search/icon/list/test/script.js` a face with no star reads no set file | Wednesday, December 16, 2026, 08:44 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` it mounts by itself on a bare page that loads spirit.js and then this file alone | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` nothing it runs throws | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.80 | `spirit/element/statusBox/test/script.js` a job that ends takes its icon away, the others stay | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.80 | `spirit/element/statusBox/test/script.js` a running Run job shows one large icon, the manifest icon of Run, with a title naming the job | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.80 | `spirit/element/statusBox/test/script.js` a running classify job shows 🧮 titled classify, a running gaps job 🔎 titled gaps, a running publishdata job 📝 titled pu | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.80 | `spirit/element/statusBox/test/script.js` big counts never widen the bar: in a 520 px space it stays 520 px wide, both boxes inside | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.80 | `spirit/element/statusBox/test/script.js` right to left the bar ends with red, blue, need running, unclassified, and the counts stand right of the job icons | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.80 | `spirit/element/statusBox/test/script.js` the cognitive count the stream brings as blues is shown in a blue box, beside the red box and its own number | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.80 | `spirit/element/statusBox/test/script.js` the counts follow the stream by themselves: new numbers replace the old, no press | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.80 | `spirit/element/statusBox/test/script.js` the job icons are drawn at 2em, vertically centred in the bar, right of the mode and the busy icons | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.80 | `spirit/element/statusBox/test/script.js` the right side shows the unclassified count and the need running count, the stream's, each titled with its words | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/table/list/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` every BRANCH it calls or watches, it required that BRANCH's interface itself, before the call or the watch | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/fileSystem/script.js` | 0.80 | `spirit/fs/fileSystem/test/script.js` saveFile writes nothing through a link to spirit/state/, and says it did not | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/fs/script.js` | 0.80 | `spirit/fs/test/script.js` the node answers no call by the old word: fs.stat is refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/fs/script.js` | 0.80 | `spirit/fs/test/script.js` the node refuses spirit.fs.save with no content | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/fs/script.js` | 0.80 | `spirit/fs/test/script.js` the node refuses spirit.fs.stat with a path that is no file path, a number, as a bad request | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/fs/script.js` | 0.80 | `spirit/fs/test/script.js` the node refuses spirit.fs.stat with an argument its validator does not name | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/fs/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` every BRANCH it calls or watches, it required that BRANCH's interface itself, before the call or the watch | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` it mounts by itself on a bare page that loads spirit.js and then this file alone | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` nothing it runs throws | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/git/push/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/grant/auth/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/grant/client/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/grant/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/grant/server/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/introSpector/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/job/client/script.js` | 0.80 | `spirit/testicle/run/browser/script.js` with no element installed, nothing it runs throws | Tuesday, December 15, 2026, 06:21 UTC |
| ❌ | `spirit/job/client/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/job/engine/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/job/joinstepsjob/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/job/peerbranchsearch/cgi/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/job/peerbranchsearch/client/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/job/peerbranchsearch/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/job/processjob/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/job/run/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/job/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/job/server/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/listLimiter/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/net/client/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/net/fence/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/net/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/net/server/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/nodeCard/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/nodeSearches/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/nodeSettings/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/nodeStore/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/peer/arrivals/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/peer/client/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/peer/door/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/peer/file/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/peer/packet/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/peer/post/queue/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/peer/post/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/peer/relay/key/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/peer/relay/key/seal/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/peer/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/peer/server/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/provider/client/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/provider/offer/client/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/provider/offer/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:54 UTC |
| ❌ | `spirit/script.js` | 0.80 | `spirit/test/script.js` after its node restarts on the same port, the page's stream comes back by itself: the node is heard again within 60 s | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.80 | `spirit/test/script.js` after the logout the relay holds the login no more | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.80 | `spirit/test/script.js` the page cancels the silent stream first, so the old one ended before the new one was sent | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.80 | `spirit/test/script.js` the page says the stream is down, onConnection false, before the new one | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/server/script.js` | 0.80 | `spirit/server/test/script.js` a page outside spirit/ naming ../../spirit/state/identity.json makes its browser ask an address the node refuses | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.80 | `spirit/server/test/script.js` a raw GET of /media/%2e%2e/spirit/state/identity.json, its dots encoded, is refused | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.80 | `spirit/server/test/script.js` a raw GET of /media/zz/../../spirit/state/identity.json, its dots kept, is refused | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.80 | `spirit/server/test/script.js` a relay the launcher starts with --relay, whose store cannot open, exits 78 for systemd | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.80 | `spirit/server/test/script.js` no climbing address, plain or encoded, brings back the node's identity, its node.json or the machine's passwd | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.80 | `spirit/server/test/script.js` the launcher refuses a mode it does not know: it exits, with a code that is not 0, and serves nothing | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.80 | `spirit/server/test/script.js` the old door, under api, answers no call: 404 or 405 | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/testicle/test/any/branchRules/script.js` | 0.80 | `spirit/testicle/test/any/branchRules/test/script.js` each script uses the node it is handed, so calls naming spirit.bundle and calls naming spirit.zznewshape both reach it | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/type/object/iconRow/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/idAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/idKeyPage/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/job/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/jobCancelAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/jobGetAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/jobPage/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/jobPublished/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/jobRow/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/jobRunAnswer/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/jobRunAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/joinAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/keyPathAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/lab/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/labHandAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/labSlot/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/labelAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/leaveAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/listenerAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/manifest/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/modelAddAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/modelFill/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/modelFillAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/modelRow/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/modelSearchAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/modelSetAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/modelsAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/offerAddAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/offerRow/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/offerSearchAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/pathAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/payload/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/peerbranchsearchRunAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/person/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/personaAddAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/personaRow/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/personaSearchAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/personaSetAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/postAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/posted/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/preferencesAnswer/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/preferencesAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/providerAddAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/providerRow/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/providerSetAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/publicKeyAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/publishAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/qAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/relayDelivery/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/relayFace/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:55 UTC |
| ❌ | `spirit/type/object/relayReceipt/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/relayRoll/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/relayRow/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/remoteAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/remoteNodes/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/replyAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/responseFormat/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/revoked/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/rowId/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/runAllCancelled/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/runLimit/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/saveAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/scriptAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/scriptFact/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/scriptFile/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/scriptJson/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/scriptRow/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/scriptSetAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/searchAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/setAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/setDescriptionAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/setNameAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/started/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/streamAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/streamKind/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/subscribeAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/subscribed/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/suiteSearchAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/suiteSetAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/suiteVerdict/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/testHolder/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/testRenamed/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/testRow/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/testicleHoldAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/testiclePreferences/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/testicleRenameAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/testicleResultAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/testicleRunAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/testicleSearchAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/testicleTimeLimitAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/textAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/textKeyPage/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/textMap/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/thinking/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/unsubscribed/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/verbAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/verbList/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/object/verbsDebugAsk/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/ID/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/IDNew/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/IDNewSelect/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/URL/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/agentWord/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/description/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/descriptionSelect/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/effortName/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/email/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/file/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/file/script/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/file/script/testicle/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/file/scriptSelect/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/fileContent/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/fileSelect/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/glyph/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/glyphSelect/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/helper/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/hex/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/httpMethod/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/json/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/label/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/labelSelect/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/linklabel/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/paragraph/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/path/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/phase/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/relay/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/route/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/routeSelect/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/sealed/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/signature/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/testResult/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:56 UTC |
| ❌ | `spirit/type/string/word/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:57 UTC |
| ❌ | `spirit/type/string/wordSelect/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:57 UTC |
| ❌ | `spirit/word/script.js` | 0.80 | `spirit/testicle/scriptClassify/script.js` it loads, so it can be classified | Friday, December 18, 2026, 05:57 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.70 | `spirit/app/agent/run/test/script.js` it leaves nothing new in the run folder | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/desk/script.js` | 0.70 | `spirit/testicle/run/node/script.js` the node its runner hands it, with the apps of the scripts on, is the tree to require the scripts in | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.70 | `spirit/app/manager/test/script.js` a cgi app whose manifest does not say runArguments keeps its tile, shellMount true, even with an element built on the common par | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.70 | `spirit/app/manager/test/script.js` active takes the key of a nested app: it answers 200 and writes active true in the app's state | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.70 | `spirit/app/manager/test/script.js` icon takes the key of a nested app and answers 200 | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.70 | `spirit/app/manager/test/script.js` label takes the key of a nested app and answers 200 | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` it does not pollute the window namespace: no name of its own lands on the window | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` the page it is mounted on holds no name on the window but spirit | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/engine/script.js` | 0.70 | `spirit/app/pullorigin/engine/test/script.js` a clash no side wins leaves master at origin's, its owner's commit kept on a branch, and says so | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` it does not pollute the window namespace: no name of its own lands on the window | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` the page it is mounted on holds no name on the window but spirit | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` it does not pollute the window namespace: no name of its own lands on the window | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` the page it is mounted on holds no name on the window but spirit | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` it does not pollute the window namespace: no name of its own lands on the window | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` the page it is mounted on holds no name on the window but spirit | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a batch of several scripts says "estimating" before its first script is finished, and after each finished script says about how  | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a failed judging leaves no row in testicle, so the script stays due | Friday, December 18, 2026, 07:14 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a gap whose quote is empty or missing is still filed: the quote is a reference the model is asked for, and no gap is dropped for | Friday, December 18, 2026, 07:11 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a gap whose quote is found in none of the script, its test and its spec is still filed: the job does not match quotes | Friday, December 18, 2026, 07:11 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a judged script is reported to testicle: one current row with the job file as its suite and a test title, failed when gaps were  | Friday, December 18, 2026, 07:10 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a run of three scripts tells no eta before its first script is done, then an eta figured from this run alone: at least one, neve | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a run over scripts none of which was ever judged sends no eta: no time to go by, nothing is guessed | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a script holds only its newest judgement: after more of them the older ones are gone, one object (Andy: ONE object cognitive) | Friday, December 18, 2026, 07:13 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a script is judged: its test/script.json holds cognitive, one object with the job id, the hash of its three files and the model' | Friday, December 18, 2026, 07:09 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a script the model finds nothing wrong with is filed as the cognitive object with gaps [] and its hash, and the old staleDocumen | Friday, December 18, 2026, 07:09 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a script whose agent run fails keeps its cognitive object as it was and its attempt holds the failure with its reason | Friday, December 18, 2026, 07:13 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a script whose test/script.json cannot be written does not stop the app: a script run after it is still filed | Friday, December 18, 2026, 07:13 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a script with no gaps is reported passed, under the same test title, with the time the examination took | Friday, December 18, 2026, 07:10 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a script with no test/script.json gets one holding only cognitive | Friday, December 18, 2026, 07:09 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a sentence the model repeats at the same severity keeps the first entry's confidence and quote | Friday, December 18, 2026, 07:11 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a sentence the model repeats is filed once, with the severity, confidence and quote of its higher-severity entry | Friday, December 18, 2026, 07:10 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` an answer that is no JSON files no judgement: the cognitive object stays as it was and its attempt holds the failure with its re | Friday, December 18, 2026, 07:12 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` an answer the app's own callback refuses reaches the job all the same: within seconds, not its ten minute wait, the test/script. | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` an answer whose severity is outside 0 to 1 files no judgement: the cognitive object stays as it was and its attempt holds the fa | Friday, December 18, 2026, 07:13 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` an answer with a confidence outside 0 to 1 files no judgement: the cognitive object stays as it was and holds the failure beside | Friday, December 18, 2026, 07:12 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` an answer with a gap that has no confidence files no judgement: the cognitive object stays as it was and its attempt holds the f | Friday, December 18, 2026, 07:12 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` complain files nothing into a script.json that is no scriptJson, a fact with reds as a word: the file stays as it was | Friday, December 18, 2026, 07:13 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` on a node where testicle runs and nobody switched the gaps job on, pressing its Run is answered, not refused as an app that runs | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` run with an empty script files nothing into a script.json holding an old gaps root, which scriptJson does not hold: the file sta | Friday, December 18, 2026, 07:14 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` run with an empty script judges again a script whose hash is stale: the new judgement replaces the object and the old gap is gon | Friday, December 18, 2026, 07:14 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` run with an empty script takes its scripts from testicle, not from the files: one whose test/script.json is up to date but has n | Friday, December 18, 2026, 07:14 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` scripts already judged do not use up the search answer: one that sorts after sixty judged ones is asked in the same run | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` spirit.job.cancel of the job ends its loop: after the cancel the model is asked for at most one more of four scripts owed, a req | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` the gaps are filed sorted by confidence, the surest first, and gaps of the same confidence keep the order the model gave | Friday, December 18, 2026, 07:11 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` the job's progress for a script says how many bytes its three files were, the sum of the script, its test and its spec as they a | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` the severity reported is the average of the top 3 severities of the cognitive object's gaps: 0.9, 0.6 and 0.3 of the newest judg | Friday, December 18, 2026, 07:10 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` two gaps with the same confidence are both filed: only the range 0 to 1 is checked of a confidence | Friday, December 18, 2026, 07:12 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` when a run is over the job tells its end: the stream carries the state end for the gaps job, so the status tab and the icons dro | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.70 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` while the model has not answered, nothing is in the test/script.json: no note that it was asked, the file is as it was; the answ | Friday, December 18, 2026, 07:13 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.70 | `spirit/app/testicle/element/test/script.js` before any test of the suite reports, the suite running alone shows the walker | Wednesday, December 16, 2026, 08:56 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.70 | `spirit/app/testicle/element/test/script.js` once the server is back to listening, the monitor shows 🛌 | Wednesday, December 16, 2026, 09:00 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.70 | `spirit/app/testicle/element/test/script.js` the script panel shows script last modified, own suite last modified and own md file last modified, each the modified time of it | Wednesday, December 16, 2026, 09:02 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.70 | `spirit/app/testicle/element/test/script.js` the script panel shows three buttons, Script, Test and Document, above its list of suites | Wednesday, December 16, 2026, 09:02 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.70 | `spirit/app/testicle/element/test/script.js` the script panel: doc.js is clicked, and its tab opens with its title, the full script name | Wednesday, December 16, 2026, 09:02 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.70 | `spirit/app/testicle/element/test/script.js` while a suite the server started runs, the monitor shows the walker | Wednesday, December 16, 2026, 08:58 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.70 | `spirit/app/testicle/element/test/script.js` while the suite runs, the permanent testicle search tab shows iota's tests by itself | Wednesday, December 16, 2026, 08:58 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.70 | `spirit/app/testicle/element/test/script.js` ⚙ on the left strip is pressed | Wednesday, December 16, 2026, 09:00 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` it does not pollute the window namespace: no name of its own lands on the window | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` the page it is mounted on holds no name on the window but spirit | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` with no element installed, it does not pollute the window namespace: no name of its own lands on the window | Tuesday, December 15, 2026, 06:01 UTC |
| ❌ | `spirit/app/testicle/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` with no element installed, the page it is loaded on holds no name on the window but spirit | Tuesday, December 15, 2026, 06:01 UTC |
| ❌ | `spirit/client/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` with no element installed, it does not pollute the window namespace: no name of its own lands on the window | Tuesday, December 15, 2026, 06:06 UTC |
| ❌ | `spirit/client/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` with no element installed, the page it is loaded on holds no name on the window but spirit | Tuesday, December 15, 2026, 06:06 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.70 | `spirit/contact/faceHome/test/script.js` the face logs in by the mailed token | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.70 | `spirit/element/search/contact/detail/test/script.js` the relay mails a join code | Thursday, December 17, 2026, 19:28 UTC |
| ❌ | `spirit/element/search/provider/detail/script.js` | 0.70 | `spirit/element/search/provider/detail/test/script.js` a delete the node refuses says why | Friday, December 18, 2026, 07:21 UTC |
| ❌ | `spirit/element/search/provider/detail/script.js` | 0.70 | `spirit/element/search/provider/detail/test/script.js` a provider deleted calls close | Friday, December 18, 2026, 07:22 UTC |
| ❌ | `spirit/element/search/provider/detail/script.js` | 0.70 | `spirit/element/search/provider/detail/test/script.js` picking anthropic saves the row's plugin, and picking none takes it away | Friday, December 18, 2026, 07:21 UTC |
| ❌ | `spirit/element/search/provider/detail/script.js` | 0.70 | `spirit/element/search/provider/detail/test/script.js` removing the key takes two presses | Friday, December 18, 2026, 07:21 UTC |
| ❌ | `spirit/element/search/provider/detail/script.js` | 0.70 | `spirit/element/search/provider/detail/test/script.js` the key says not set, and a key typed is saved, the field emptied and saying set | Friday, December 18, 2026, 07:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` it does not pollute the window namespace: no name of its own lands on the window | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` the page it is mounted on holds no name on the window but spirit | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.70 | `spirit/element/statusBox/test/script.js` the red box stands right of the icons | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/table/model/list/script.js` | 0.70 | `spirit/element/table/model/list/test/script.js` a model with a rating shows 🟢 in its row | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/table/model/list/script.js` | 0.70 | `spirit/element/table/model/list/test/script.js` a model with no rating shows no 🟢 in its row | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/table/model/list/script.js` | 0.70 | `spirit/element/table/model/list/test/script.js` the list shows every model with no provider picked, and the search's 🪣 row has a provider dropdown beside Ask's | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/table/model/list/script.js` | 0.70 | `spirit/element/table/model/list/test/script.js` with Aprov picked the list shows only its models | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/table/model/list/script.js` | 0.70 | `spirit/element/table/model/list/test/script.js` with Bprov picked the list shows only gemma-b | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/table/model/list/script.js` | 0.70 | `spirit/element/table/model/list/test/script.js` with none picked again the list shows every model | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/table/model/list/script.js` | 0.70 | `spirit/element/table/model/list/test/script.js` with ratings set, the list with no words and no sorted column puts the higher rating first and the unrated last | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/fs/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` it does not pollute the window namespace: no name of its own lands on the window | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` the page it is mounted on holds no name on the window but spirit | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/job/client/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` with no element installed, it does not pollute the window namespace: no name of its own lands on the window | Tuesday, December 15, 2026, 06:21 UTC |
| ❌ | `spirit/job/client/script.js` | 0.70 | `spirit/testicle/run/browser/script.js` with no element installed, the page it is loaded on holds no name on the window but spirit | Tuesday, December 15, 2026, 06:21 UTC |
| ❌ | `spirit/job/engine/script.js` | 0.70 | `spirit/job/engine/test/script.js` every switched-on app server starts again after the kill | Tuesday, December 15, 2026, 06:49 UTC |
| ❌ | `spirit/testicle/headLessChrome/script.js` | 0.70 | `spirit/testicle/headLessChrome/test/script.js` no lab node is left locked once its holders ended | Friday, December 18, 2026, 06:30 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.70 | `spirit/testicle/run/none/script.js` no tracked file of the repository names spirit/run/node_modules | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.70 | `spirit/testicle/run/none/script.js` none of them names the old run://test/, in code, comment or document | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/testicle/test/any/branchRules/script.js` | 0.70 | `spirit/testicle/test/any/branchRules/test/script.js` a copy is made whose new-shape branch declares a verb the node does not serve | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/testicle/test/any/branchRules/script.js` | 0.70 | `spirit/testicle/test/any/branchRules/test/script.js` a copy is made whose ping.json alone describes the ping's request and reply | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/testicle/test/any/branchRules/script.js` | 0.70 | `spirit/testicle/test/any/branchRules/test/script.js` a copy is made whose planted branch's ping takes another type than the node's | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/testicle/test/any/noFuckingGarbage/script.js` | 0.70 | `spirit/testicle/test/any/noFuckingGarbage/test/script.js` over the whole tree, with a script missing its own test, the check is red | Friday, December 18, 2026, 07:19 UTC |
| ❌ | `spirit/testicle/test/browser/formRules/script.js` | 0.70 | `spirit/testicle/test/browser/formRules/test/script.js` Add is pressed, and the form it opens is walked | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/browser/formRules/script.js` | 0.70 | `spirit/testicle/test/browser/formRules/test/script.js` a button that sends nothing and says nothing leaves its field faulted | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/browser/formRules/script.js` | 0.70 | `spirit/testicle/test/browser/formRules/test/script.js` a field saved through fetch, a call posted to the node, is answered by the rules' stand-in at once with what it was given, and n | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/browser/formRules/script.js` | 0.70 | `spirit/testicle/test/browser/formRules/test/script.js` a field saved through the page's one door, spirit's transport, is answered by the rules' stand-in at once, with no node | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/browser/formRules/script.js` | 0.70 | `spirit/testicle/test/browser/formRules/test/script.js` a field that saves when left but keeps the typed value on screen, before the node's data brings it, is faulted | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/browser/formRules/script.js` | 0.70 | `spirit/testicle/test/browser/formRules/test/script.js` a field that sends nothing when left, with no button to send it, is faulted | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/browser/formRules/script.js` | 0.70 | `spirit/testicle/test/browser/formRules/test/script.js` a form drawn anew after a save is faulted for the replaced fields and the lost cursor | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/browser/formRules/script.js` | 0.70 | `spirit/testicle/test/browser/formRules/test/script.js` a group sent by its button is faulted in nothing | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/browser/formRules/script.js` | 0.70 | `spirit/testicle/test/browser/formRules/test/script.js` a search's own box is not faulted for saving nothing | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/browser/formRules/script.js` | 0.70 | `spirit/testicle/test/browser/formRules/test/script.js` a send refused before it leaves, said and with the input kept, is not faulted | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/browser/formRules/script.js` | 0.70 | `spirit/testicle/test/browser/formRules/test/script.js` fields saved when they are left, showing their old value again at once, are faulted in nothing | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/browser/formRules/script.js` | 0.70 | `spirit/testicle/test/browser/formRules/test/script.js` the first row of a list is pressed, and the form it opens is walked | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.70 | `spirit/testicle/testReport/test/script.js` a suite given its tests best times runs to its end | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.70 | `spirit/testicle/testReport/test/script.js` a suite that waits only for conditions under limits it clears, and pauses under 100 ms, gets that row green | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.70 | `spirit/testicle/testReport/test/script.js` a suite whose test waits out a timer of 150 ms, whatever its callback, gets the reporter's own test row, no test sleeps on a fix | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.70 | `spirit/testicle/testReport/test/script.js` a suite whose tests have no time, or a long one, runs to its end | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.70 | `spirit/testicle/testReport/test/script.js` a suite whose tests wait for the world runs to its end | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.70 | `spirit/testicle/testReport/test/script.js` a test's result reaches the node before the next test, blocking the process for three seconds, ends | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/zz/code.js` | 0.70 | `spirit/testicle/run/browser/script.js` with no element installed, it does not pollute the window namespace: no name of its own lands on the window | Friday, December 18, 2026, 07:19 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.60 | `spirit/app/adapter/test/script.js` a cgi that does not leave is closed by the node in the end, and the app answers the next call | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.60 | `spirit/app/adapter/test/script.js` that other verb's process left by itself: the node did not close it at its answer | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.60 | `spirit/app/agent/run/test/script.js` a job file naming a replyType, run with json true, an answer that passes the type: the callback is handed the head and the answe | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.60 | `spirit/app/agent/run/test/script.js` a job file naming no replyType gets a reply text and no answer, as it did | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.60 | `spirit/app/agent/run/test/script.js` a replyType and an answer of the wrong shape is a failed call as a refusal is: the next model is asked, and its answer, if it pa | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.60 | `spirit/app/agent/run/test/script.js` a replyType and every model answering the wrong shape: not answered, no answer, and the why names each model asked | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.60 | `spirit/app/agent/run/test/script.js` json absent or false, the request carries no response_format | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.60 | `spirit/app/chat/engine/test/script.js` past a thousand lines, chat.search finds the newest needle, never the oldest, and says more | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/monitor/element/script.js` | 0.60 | `spirit/testicle/run/browser/script.js` mounted empty, every input and button it draws has a listener on itself or on a node between it and its box | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.60 | `spirit/testicle/run/browser/script.js` mounted empty, every input and button it draws has a listener on itself or on a node between it and its box | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.60 | `spirit/testicle/run/browser/script.js` mounted empty, every input and button it draws has a listener on itself or on a node between it and its box | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.60 | `spirit/testicle/run/browser/script.js` mounted empty, every input and button it draws has a listener on itself or on a node between it and its box | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.60 | `spirit/testicle/run/browser/script.js` mounted empty, every input and button it draws has a listener on itself or on a node between it and its box | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/starter/element/script.js` | 0.60 | `spirit/testicle/run/browser/script.js` mounted empty, every input and button it draws has a listener on itself or on a node between it and its box | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.60 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` run with an empty script asks the model nothing for a script testicle holds a current row of the job for | Friday, December 18, 2026, 07:14 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.60 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` run with an empty script judges the scripts testicle has no current row of the job for, one agent run at a time, never two toget | Friday, December 18, 2026, 07:14 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.60 | `spirit/app/testicle/element/test/script.js` a branch folder pressed in that panel opens a tab 📖 with its dotted path, showing the folder's test/script.json in CodeMirror | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.60 | `spirit/app/testicle/element/test/script.js` a second press within the ten seconds clears: the file keeps only its spec root | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.60 | `spirit/app/testicle/element/test/script.js` in auto the run panel shows no Clear generated info button, and in manual it is back | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.60 | `spirit/app/testicle/element/test/script.js` in manual, the run panel holds a button Clear generated info beside the runAll form, in the same panel | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.60 | `spirit/app/testicle/element/test/script.js` one press of Clear generated info clears nothing: the files are as they were, and the button says it is armed, its words changed | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.60 | `spirit/app/testicle/element/test/script.js` the first press disarms after ten seconds: a press after them only arms again and clears nothing | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.60 | `spirit/app/testicle/element/test/script.js` the gaps of an older run are not in that tab | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.60 | `spirit/app/testicle/element/test/script.js` the 📖 tab of a branch folder fills its pane: the CodeMirror of test/script.json reaches the pane's bottom and right edge | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.60 | `spirit/testicle/run/browser/script.js` mounted empty, every input and button it draws has a listener on itself or on a node between it and its box | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/engine/repair/script.js` | 0.60 | `spirit/testicle/run/none/script.js` every call of spirit.slashedPath, dottedPath and statePath in product code takes one name or path held whole, never joined from  | Thursday, December 17, 2026, 03:22 UTC |
| ❌ | `spirit/app/testicle/engine/repair/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no product script builds a path to a type file or a script.js from pieces: no spirit/type/ joined with a name, no 'script.js' ap | Thursday, December 17, 2026, 03:19 UTC |
| ❌ | `spirit/app/testicle/engine/repair/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no product script builds an app's path from a name: no 'spirit/app/' + a name, no path.join of 'app' with one | Thursday, December 17, 2026, 03:19 UTC |
| ❌ | `spirit/app/testicle/engine/repair/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no product script makes a branch path from a single word: nothing joins spirit/ or spirit/app/ with a name | Thursday, December 17, 2026, 03:22 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 0.60 | `spirit/testicle/run/none/script.js` every spirit.requireScript argument in product code is one path written out whole, never joined from pieces | Thursday, December 17, 2026, 03:19 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 0.60 | `spirit/testicle/run/none/script.js` every spirit.requireScript in product code is handed a full path, 'spirit/<...>.js', written out as one string or held whole in  | Thursday, December 17, 2026, 03:19 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 0.60 | `spirit/testicle/run/none/script.js` no product script builds a path to a type file or a script.js from pieces: no spirit/type/ joined with a name, no 'script.js' ap | Thursday, December 17, 2026, 03:19 UTC |
| ❌ | `spirit/element/monitor/task/script.js` | 0.60 | `spirit/element/monitor/task/test/script.js` a job that failed shows failed on the line for five seconds, then the row is as it was before the run | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/task/script.js` | 0.60 | `spirit/element/monitor/task/test/script.js` a job that finished shows finished on the line for five seconds, then the row is as it was before the run: the label and Run | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/task/script.js` | 0.60 | `spirit/element/monitor/task/test/script.js` a job that was cancelled shows cancelled on the line for five seconds, then the row is as it was before the run | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/icon/script.js` | 0.60 | `spirit/element/search/icon/test/script.js` once a glyph is picked its dropdown field shows that icon alone, not its name: the field text without the arrow is the glyph | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.60 | `spirit/testicle/run/browser/script.js` mounted empty, every input and button it draws has a listener on itself or on a node between it and its box | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.60 | `spirit/element/statusBox/test/script.js` the red box stands just right of the blue box, at the right edge of the status bar | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.60 | `spirit/testicle/run/browser/script.js` mounted empty, every input and button it draws has a listener on itself or on a node between it and its box | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/table/list/script.js` | 0.60 | `spirit/testicle/run/browser/script.js` mounted empty, every input and button it draws has a listener on itself or on a node between it and its box | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.60 | `spirit/testicle/run/browser/script.js` mounted empty, every input and button it draws has a listener on itself or on a node between it and its box | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/job/peerbranchsearch/cgi/script.js` | 0.60 | `spirit/testicle/run/none/script.js` every spirit.requireScript in product code is handed a full path, 'spirit/<...>.js', written out as one string or held whole in  | Thursday, December 17, 2026, 03:19 UTC |
| ❌ | `spirit/relay/server/script.js` | 0.60 | `spirit/relay/server/test/script.js` a stranger's search on the relay is neither matched nor answered by the owner's own name, the face logins, the email or emailVer | Monday, December 14, 2026, 12:32 UTC |
| ❌ | `spirit/server/script.js` | 0.60 | `spirit/server/test/script.js` a reply its <verb>.json describes goes out from the node as the handler made it | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.60 | `spirit/server/test/script.js` a reply its <verb>.json refuses is not sent by the node: it answers a refusal with a code | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.60 | `spirit/server/test/script.js` the caller refuses a reply its <verb>.json refuses, as it arrives | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.60 | `spirit/server/test/script.js` the caller takes a reply its <verb>.json describes, as it arrives | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.60 | `spirit/server/test/script.js` the node and the caller refuse that reply with the same code and the same words | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/testicle/test/any/branchRules/script.js` | 0.60 | `spirit/testicle/test/any/branchRules/test/script.js` judged against that node, that copy keeps the two one-place rules | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/testicle/test/any/branchRules/script.js` | 0.60 | `spirit/testicle/test/any/branchRules/test/script.js` judged against that node, the drifted copy breaks the rule that both sides refuse alike | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/testicle/test/any/branchRules/script.js` | 0.60 | `spirit/testicle/test/any/branchRules/test/script.js` judged against that node, the planted branch whose script.js is the node's keeps the rule that both sides refuse alike | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/testicle/test/any/branchRules/script.js` | 0.60 | `spirit/testicle/test/any/branchRules/test/script.js` judged against that node, the planted branch with copies of its ping's arguments and no reply described breaks the two one-place | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/testicle/test/node/placeRules/script.js` | 0.60 | `spirit/testicle/test/node/placeRules/test/script.js` a planted script calling fetch of its own is red on the wire | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/node/placeRules/script.js` | 0.60 | `spirit/testicle/test/node/placeRules/test/script.js` a planted script following the node's stream through spirit, a turn after it loads, keeps the wire | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/node/placeRules/script.js` | 0.60 | `spirit/testicle/test/node/placeRules/test/script.js` a planted script leaving an interval running is red on timers, and only there | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/node/placeRules/script.js` | 0.60 | `spirit/testicle/test/node/placeRules/test/script.js` a planted script opening a socket of its own is red on the wire, and only there | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/node/placeRules/script.js` | 0.60 | `spirit/testicle/test/node/placeRules/test/script.js` a planted script printing as it loads is red on printing, and only there | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/node/placeRules/script.js` | 0.60 | `spirit/testicle/test/node/placeRules/test/script.js` a planted script writing a file beside spirit/ in run:// is red on run://, and only there | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/node/placeRules/script.js` | 0.60 | `spirit/testicle/test/node/placeRules/test/script.js` the script keeping every rule leaves nothing in run://, prints nothing, leaves no timer and opens nothing past spirit | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.60 | `spirit/testicle/testReport/test/script.js` a test that takes four times its best time passes, as on a busy machine, its limit being five times the best | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.60 | `spirit/testicle/testReport/test/script.js` a test written with a long limit keeps half of it, however small its best time: 2700 ms against 6000 passes | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.60 | `spirit/testicle/testReport/test/script.js` after the world came, the limit counts on: 1400 ms of its own against 1000 is red | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.60 | `spirit/testicle/testReport/test/script.js` what a test waits for the world is not its own time: 1500 ms of it against a limit of 1000 is green | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` a .js file named in files is put in without its comments: whole-line, trailing and block gone, the code and a // inside a string | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` a file named in files is put in for its @word, and a value for its &word, in the one message the model is asked | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` a job file with a prompt alone asks the model with no temperature and no token limit | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` a right job file is taken, and a file that is no job file, a missing one, and one that is not a cognitiveJob are refused, and th | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` a run of a job file asks the model its prompt with the values in, with the file's temperature and token limit | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` an agent run whose answer is not in when its time budget runs out makes its callback as not answered, too slow, with an empty re | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` an answer longer than the payload limit is sent to the first model of the rated list, and the callback gets what that said | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` an answer still too long after that is the original, cut at a whole character to fit the payload limit | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` an answer that fits makes one request of the model, the cap is not asked | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` an answer that is valid JSON and fits the payload limit is handed over byte for byte | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` an answer that is valid JSON and longer than the payload limit stays valid JSON: its list is cut a whole element at a time, each | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` an answer that is valid JSON and too long is not sent back to the model to be shortened: one request only | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` an answer that is valid JSON wrapped in a code fence and longer than the payload limit is cut a whole list element at a time as  | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` json absent, the first model answers prose: the reply is the prose, and no other model was asked | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` json false, the first model answers prose: the reply is the prose, as when json is absent | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` json true and every model answers prose: not answered, and the why names each model that was asked | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` json true, a reply that is a bare number is no answer: it is a failed call, the next model is asked | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` json true, a reply wrapped in a code fence that holds a JSON object is taken, as the model gave it | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` json true, the first model answers prose and the second JSON: the reply is the second's, and both were asked | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` once that agent run is done, the same callback verb takes an agent run again | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` once the time budget has run out, the same callback verb takes an agent run again | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` the cap goes to the first model of the rated list, not to the one that answered | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` the cut answer with its head, as the callback is handed them, fits the payload limit together | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` what the callback is handed passes the agentReply type | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` while an agent run's callback verb is active, another agent run for that verb, with other args, is refused at once as already-ru | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.50 | `spirit/app/agent/run/test/script.js` while that callback verb is active, an agent run for another callback verb is taken | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.50 | `spirit/testicle/run/none/script.js` no tracked file mentions backup, in any case, by path or by content (this rule's own three files and the third-party codeMirror  | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/zz/code.js` | 0.50 | `spirit/testicle/run/none/script.js` no comment in the script | Friday, December 18, 2026, 07:19 UTC |
| ❌ | `spirit/app/agent/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/app/agent/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/app/agent/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it requires spirit.js first | Friday, December 18, 2026, 07:19 UTC |
| ❌ | `spirit/app/agent/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict', takes spirit first, and loads the tree only through spirit.requireScript | Friday, December 18, 2026, 07:19 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it requires spirit.js first | Friday, December 18, 2026, 07:19 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict', takes spirit first, and loads the tree only through spirit.requireScript | Friday, December 18, 2026, 07:19 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.40 | `spirit/app/desk/element/desk/test/script.js` an item the List shows opens without asking the server for item.get, its facts taken from the cache | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.40 | `spirit/app/desk/element/desk/test/script.js` each item opens in its own details layer | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.40 | `spirit/app/desk/element/desk/test/script.js` the first item, opened again, is shown as it was left, in its own layer, with nothing asked | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/app/desk/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/app/desk/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it requires spirit.js first | Friday, December 18, 2026, 07:19 UTC |
| ❌ | `spirit/app/desk/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict', takes spirit first, and loads the tree only through spirit.requireScript | Friday, December 18, 2026, 07:19 UTC |
| ❌ | `spirit/app/job/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/job/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/job/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/join/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/join/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/join/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its searches are each made with a branch of the store, no rows of their own | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/join/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.40 | `spirit/app/manager/test/script.js` on the node testicle's row says intrinsic true and not active before any press | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it keeps its height and its width when given far more than it holds | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/monitor/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/monitor/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/monitor/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/monitor/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its searches are each made with a branch of the store, no rows of their own | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/monitor/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, every input it draws has a maxlength | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/monitor/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/provider/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/provider/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/provider/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/cgi/script.js` | 0.40 | `spirit/app/pullorigin/cgi/test/script.js` it prints one line on its job's log, saying pullorigin: ok | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/pullorigin/cgi/script.js` | 0.40 | `spirit/app/pullorigin/cgi/test/script.js` its app's job says done, with that line's text | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/pullorigin/cgi/script.js` | 0.40 | `spirit/app/pullorigin/cgi/test/script.js` run answers started at once | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/pullorigin/cgi/script.js` | 0.40 | `spirit/app/pullorigin/cgi/test/script.js` the clone then stands at the front of origin's master, the commit it did not hold | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` a change written into what it watches redraws it | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` created once more and destroyed, it leaves no listener on window or document, no interval and no element on the page | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, it lets every subscription it made go | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, its box is empty | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every call it puts on the wire goes through spirit | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every file it asks for is there | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every pictograph it draws lies inside the icon element | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it keeps its height and its width when given far more than it holds | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it never grows its box, and the page never scrolls sideways | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it says no error on the console | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its searches are each made with a branch of the store, no rows of their own | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, every input it draws has a maxlength | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, no node of it carries margin, padding or gap in its style attribute, and no <style> block it adds sets them | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, the box it puts into its container declares a constraint: overflow not visible | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` a change written into what it watches redraws it | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` created once more and destroyed, it leaves no listener on window or document, no interval and no element on the page | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, it lets every subscription it made go | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, its box is empty | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every call it puts on the wire goes through spirit | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every file it asks for is there | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every pictograph it draws lies inside the icon element | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it keeps its height and its width when given far more than it holds | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it never grows its box, and the page never scrolls sideways | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it says no error on the console | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its searches are each made with a branch of the store, no rows of their own | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, every input it draws has a maxlength | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, no node of it carries margin, padding or gap in its style attribute, and no <style> block it adds sets them | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, the box it puts into its container declares a constraint: overflow not visible | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pullorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/cgi/script.js` | 0.40 | `spirit/app/pushorigin/cgi/test/script.js` it prints one line on its job's log, saying pushorigin: ok | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/pushorigin/cgi/script.js` | 0.40 | `spirit/app/pushorigin/cgi/test/script.js` its app's job says done, with that line's text | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/pushorigin/cgi/script.js` | 0.40 | `spirit/app/pushorigin/cgi/test/script.js` origin then holds the clone's commit it did not hold | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/pushorigin/cgi/script.js` | 0.40 | `spirit/app/pushorigin/cgi/test/script.js` run answers started at once | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` a change written into what it watches redraws it | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` created once more and destroyed, it leaves no listener on window or document, no interval and no element on the page | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, it lets every subscription it made go | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, its box is empty | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every call it puts on the wire goes through spirit | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every file it asks for is there | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every pictograph it draws lies inside the icon element | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it keeps its height and its width when given far more than it holds | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it never grows its box, and the page never scrolls sideways | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it says no error on the console | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its searches are each made with a branch of the store, no rows of their own | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, every input it draws has a maxlength | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, no node of it carries margin, padding or gap in its style attribute, and no <style> block it adds sets them | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, the box it puts into its container declares a constraint: overflow not visible | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` a change written into what it watches redraws it | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` created once more and destroyed, it leaves no listener on window or document, no interval and no element on the page | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, it lets every subscription it made go | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, its box is empty | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every call it puts on the wire goes through spirit | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every file it asks for is there | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every pictograph it draws lies inside the icon element | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it keeps its height and its width when given far more than it holds | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it never grows its box, and the page never scrolls sideways | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it says no error on the console | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its searches are each made with a branch of the store, no rows of their own | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, every input it draws has a maxlength | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, no node of it carries margin, padding or gap in its style attribute, and no <style> block it adds sets them | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, the box it puts into its container declares a constraint: overflow not visible | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/pushorigin/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/starter/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` a change written into what it watches redraws it | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/starter/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, it lets every subscription it made go | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/starter/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/starter/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/starter/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/starter/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its searches are each made with a branch of the store, no rows of their own | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/starter/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, every input it draws has a maxlength | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/starter/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Friday, December 18, 2026, 06:27 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a cognitive object filed by complain holds no prompt field either | Friday, December 18, 2026, 07:13 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a cognitive object filed by complain holds the job id, hash, head and gaps, in that order and nothing else | Friday, December 18, 2026, 07:13 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a run filed by complain has its gaps sorted by confidence as well | Friday, December 18, 2026, 07:11 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a run keeps the callback's own head as it came: the job, the model that answered, the mode and the tokens | Wednesday, December 16, 2026, 09:17 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a run keeps the prompt text it was asked with, as written in the job file with @script, @test and @doc unfilled, beside the hash | Wednesday, December 16, 2026, 09:17 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a run of the job names the script it judged, as its path, first of its keys | Wednesday, December 16, 2026, 09:17 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` a script is judged: its test/script.json holds documentationJudged with one run, the hash of its three files and the model's two | Wednesday, December 16, 2026, 09:17 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` complain refuses a script that is no script, naming nothing written | Friday, December 18, 2026, 07:13 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` complain with a not answered reply files no judgement and notes the failure: the cognitive object stays as it was | Friday, December 18, 2026, 07:13 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` complain with an answered reply of valid JSON files the cognitive object: the job id, the hash, the reply's head as it came, and | Friday, December 18, 2026, 07:13 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` complain with an old-style answer, plain words and no JSON, files no judgement and notes the failure | Friday, December 18, 2026, 07:13 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` its complain.json describes the field documentationJudged with its runs, head, confidence and quote, names the file test/script. | Wednesday, December 16, 2026, 09:17 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` its run.json takes script, a scriptSelect (empty for all), and answers nothing | Wednesday, December 16, 2026, 09:17 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` run on a script answers {} at once | Friday, December 18, 2026, 07:09 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` run with an empty script asks for a script whose file holds no cognitive object, only an old gaps root: it was never judged, and | Wednesday, December 16, 2026, 09:17 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` the cognitive object holds no prompt field: the prompt is the job file's, not repeated in the file | Friday, December 18, 2026, 07:09 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` the cognitive object keeps the callback's own head as it came: the model that answered, the mode, the times and the tokens | Friday, December 18, 2026, 07:09 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` the cognitive object names the job that filed it by its job id, spirit.app.testicle.cognitive.job.gaps, and holds job, hash, hea | Friday, December 18, 2026, 07:09 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` the model is handed the three files whole in one prompt: @script, @test and @doc are the script's text, its test's text and its  | Friday, December 18, 2026, 07:09 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.40 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` the three files go out whole: the script's own text is in the prompt as it is on disc | Friday, December 18, 2026, 07:09 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/app/testicle/element/test/script.js` no production file of the tree names testicle's old element paths or words.js | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/app/testicle/element/test/script.js` pressing the run icon opens a panel in the left pane holding two row forms, one to start runAll and one to start the cognitive t | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/app/testicle/element/test/script.js` pressing 📖 opens a panel in the left pane with a search field, its rows branch folders and no script file | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/app/testicle/element/test/script.js` statusBox stands under spirit/element, its test with it | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/app/testicle/element/test/script.js` testicle holds no element but its face: nothing under element/ but element/script.js and its test | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/app/testicle/element/test/script.js` testicleSetting stands under spirit/element, its test with it, and no settingsPanel folder is left | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/app/testicle/element/test/script.js` the script search stands under spirit/element/search/script with its row and its detail, each with its test, and no scriptDetail | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/app/testicle/element/test/script.js` the status words stand under spirit/element, not at the app root, their test with them | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/app/testicle/element/test/script.js` the suite search stands under spirit/element with its list and its row, each with its test | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/app/testicle/element/test/script.js` the test search stands under spirit/element with its list, its row and its detail, each with its test | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` a change written into what it watches redraws it | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` created once more and destroyed, it leaves no listener on window or document, no interval and no element on the page | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, it lets every subscription it made go | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, its box is empty | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every call it puts on the wire goes through spirit | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every file it asks for is there | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every pictograph it draws lies inside the icon element | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it keeps its height and its width when given far more than it holds | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it never grows its box, and the page never scrolls sideways | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it says no error on the console | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its searches are each made with a branch of the store, no rows of their own | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, every input it draws has a maxlength | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, no node of it carries margin, padding or gap in its style attribute, and no <style> block it adds sets them | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, the box it puts into its container declares a constraint: overflow not visible | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` the node answers its DEBUG page for it | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/engine/repair/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Thursday, December 17, 2026, 03:19 UTC |
| ❌ | `spirit/app/testicle/engine/repair/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Thursday, December 17, 2026, 03:19 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/app/testicle/engine/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/app/testicle/job/analyze/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/app/testicle/job/analyze/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.40 | `spirit/app/testicle/job/publishdata/cgi/test/script.js` a failed run prints nothing: run outside a git clone, nothing on its stdout or its stderr | Tuesday, December 15, 2026, 07:11 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/measure/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/scriptRecord/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/scriptRecord/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/app/testicle/script.js` | 0.40 | `spirit/app/testicle/test/script.js` the lab verbs take what a suite process or a job hands them, and refuse an op or a name they do not hold | Tuesday, December 15, 2026, 07:28 UTC |
| ❌ | `spirit/app/testicle/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` the node answers its DEBUG page for it | Tuesday, December 15, 2026, 06:01 UTC |
| ❌ | `spirit/app/testicle/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` with no element installed, every file it asks for is there | Tuesday, December 15, 2026, 06:01 UTC |
| ❌ | `spirit/app/testicle/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` with no element installed, it says no error on the console | Tuesday, December 15, 2026, 06:01 UTC |
| ❌ | `spirit/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` the node answers its DEBUG page for it | Tuesday, December 15, 2026, 06:06 UTC |
| ❌ | `spirit/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` with no element installed, every file it asks for is there | Tuesday, December 15, 2026, 06:06 UTC |
| ❌ | `spirit/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` with no element installed, it says no error on the console | Tuesday, December 15, 2026, 06:06 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "path <" at the root is refused with an error, and the path stays the root | Monday, December 14, 2026, 12:33 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "path <<" at the root is refused with an error, and the path stays the root | Monday, December 14, 2026, 12:33 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "verb card" at the root, the spirit branch, answers spirit/card.json's description and request in JSON, with "usage" at the very | Monday, December 14, 2026, 12:33 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "verb item.get" at spirit.app.desk answers item.get.json's description and request, its usage naming item.get and its id | Monday, December 14, 2026, 12:33 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "verb nope", a verb the spirit branch does not have, answers a JSON error, and the path stays | Monday, December 14, 2026, 12:33 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "verb" at spirit.app.agent.test, a folder with no api.js, answers a JSON error | Monday, December 14, 2026, 12:33 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "verb" at spirit.app.desk prints the verbs the console offers there, sorted | Monday, December 14, 2026, 12:33 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` "verb" at the root, the spirit branch, lists its verbs in JSON, by name only and sorted, as spirit.verbs names them | Monday, December 14, 2026, 12:33 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a dot sequence counts from the path in state: "path app.agent" at app (app.app.agent) is refused, the path stays | Monday, December 14, 2026, 12:33 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a double quote typed \" inside a quoted value arrives as one: setDescription description="a \"quoted\" word" | Monday, December 14, 2026, 12:33 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a number argument is read as a number: at spirit.net, fetch timeoutMs=5 of this machine is refused this-machine, never bad-reque | Monday, December 14, 2026, 12:33 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a path to a folder that does not exist under spirit is refused with an error, and the path stays | Monday, December 14, 2026, 12:33 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a value with a space, put in double quotes, arrives whole: setDescription description="said in four words" | Monday, December 14, 2026, 12:33 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a verb the node refuses shows the refusal as a JSON error, and the path stays: fetch timeoutMs=five at spirit.net | Monday, December 14, 2026, 12:33 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a verb's answer is printed as JSON.stringify(it, null, 2) | Monday, December 14, 2026, 12:33 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` a yes/no argument is read as true or false: at spirit.contact, search keep=true answers | Monday, December 14, 2026, 12:33 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` an object argument is read as JSON: debug debug={"on":...} sets the node's debug flag | Monday, December 14, 2026, 12:33 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` at spirit.app, "active key=spirit.app.icons active=true" answers ok, through the function its api.js names | Monday, December 14, 2026, 12:34 UTC |
| ❌ | `spirit/console/command/script.js` | 0.40 | `spirit/console/command/test/script.js` at the root, "card" executes spirit.card and shows its answer as JSON.stringify(answer, null, 2) | Monday, December 14, 2026, 12:33 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Tuesday, December 15, 2026, 06:10 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.40 | `spirit/element/introSpector/test/script.js` the introSpector keeps no tree of its own in the page's store: no apiTree branch there | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.40 | `spirit/element/joinForm/test/script.js` on a relay that sends no mail it draws an invite field and its label | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.40 | `spirit/element/joinForm/test/script.js` on a relay that sends no mail it draws no email form | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.40 | `spirit/element/joinForm/test/script.js` on a relay this node owns whose card says no mail yet, it still draws the email form | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.40 | `spirit/element/joinForm/test/script.js` on a relay whose card says services.sendMail it draws the email form | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.40 | `spirit/element/joinForm/test/script.js` sent, the invite takes the seat through contact.claim, with the relay's key, the invite and its label | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.40 | `spirit/element/joinForm/test/script.js` with no known relay that sends mail, the email form is not shown, and the invite field is | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.40 | `spirit/element/joinForm/test/script.js` with only relays that send mail it draws the email form and no invite field | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/job/memory/script.js` | 0.40 | `spirit/element/monitor/job/memory/test/script.js` a change written into the spirit job's row writes its value again at once | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/job/memory/script.js` | 0.40 | `spirit/element/monitor/job/memory/test/script.js` its value is the resident memory of the node, as bytes made readable, from the spirit job's stats | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/job/memory/script.js` | 0.40 | `spirit/element/monitor/job/memory/test/script.js` mounted, it is a value tile: its icon 🧠 drawn by the icon element, and its label Memory | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/job/script.js` | 0.40 | `spirit/element/monitor/job/test/script.js` mounted, it lays out the six tiles in one grid, in order: memory, CPU, uptime, event loop delay, connections, jobs running | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/monitor/job/script.js` | 0.40 | `spirit/element/monitor/job/test/script.js` once the stream's reading is in, each tile holds its icon and a value | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/monitor/job/uptime/script.js` | 0.40 | `spirit/element/monitor/job/uptime/test/script.js` a change written into the spirit job's row writes its value again at once | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/job/uptime/script.js` | 0.40 | `spirit/element/monitor/job/uptime/test/script.js` its value is how long the node has run, in its two largest units, from the spirit job's stats | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/job/uptime/script.js` | 0.40 | `spirit/element/monitor/job/uptime/test/script.js` mounted, it is a value tile: its icon ⏱️ drawn by the icon element, and its label Uptime | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/task/script.js` | 0.40 | `spirit/element/monitor/task/test/script.js` for a cgi app with a verb run it shows a row form with its manifest's icon and label, and a Run button | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/task/script.js` | 0.40 | `spirit/element/monitor/task/test/script.js` for an app of the old node.run kind, a face-only app, or no app at all, it shows nothing | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/task/script.js` | 0.40 | `spirit/element/monitor/task/test/script.js` given a function that gives its args, a press calls run with them: the line shows what run published of them | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/task/script.js` | 0.40 | `spirit/element/monitor/task/test/script.js` pressed again while that run goes, the node refuses it, and the refusal is said below the bubble | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/task/script.js` | 0.40 | `spirit/element/monitor/task/test/script.js` pressed, Cancel ends the job through job.cancel: the button goes, and a new Run is taken, not refused as already running | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/task/script.js` | 0.40 | `spirit/element/monitor/task/test/script.js` pressed, Run calls the cgi app's verb run: the line shows the text that run published, and the button stays Run | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/task/script.js` | 0.40 | `spirit/element/monitor/task/test/script.js` pressed, Run is busy while the node is asked: disabled, with its turning mark | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/task/script.js` | 0.40 | `spirit/element/monitor/task/test/script.js` while the job runs the row shows a Cancel button beside the status line | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/task/script.js` | 0.40 | `spirit/element/monitor/task/test/script.js` with no job running the row has no Cancel button shown | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/value/script.js` | 0.40 | `spirit/element/monitor/value/test/script.js` handed no mode, it is shown as a tile | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/value/script.js` | 0.40 | `spirit/element/monitor/value/test/script.js` mounted with an icon, a label and a value, it is a tile showing all three, the icon drawn by the icon element | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/value/script.js` | 0.40 | `spirit/element/monitor/value/test/script.js` set with the value it already shows writes it again | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/value/script.js` | 0.40 | `spirit/element/monitor/value/test/script.js` set writes a new value in place | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/oneShotJobElement/script.js` | 0.40 | `spirit/element/oneShotJobElement/test/script.js` a face that takes a mode is handed dropdown: a field of a form is a closed field, never the pane (Andy, 2026-12-08 21:30: "THAT' | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/element/oneShotJobElement/script.js` | 0.40 | `spirit/element/oneShotJobElement/test/script.js` a value picked in a dropdown face that holds no value of its own reaches the app's run: the face is handed pick, and Run sends w | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/element/oneShotJobElement/script.js` | 0.40 | `spirit/element/oneShotJobElement/test/script.js` a widgets exception of the call draws that element for its argument, in place of the type's face and of the plain input | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/element/oneShotJobElement/script.js` | 0.40 | `spirit/element/oneShotJobElement/test/script.js` an argument whose type names a face is drawn by that element, and with no plain input of its own | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/element/oneShotJobElement/script.js` | 0.40 | `spirit/element/oneShotJobElement/test/script.js` an argument whose type names no face is drawn as a plain input | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/element/oneShotJobElement/script.js` | 0.40 | `spirit/element/oneShotJobElement/test/script.js` given an app, it draws a field for each argument of the app's run verb: data-part field:word and field:pick | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/element/oneShotJobElement/script.js` | 0.40 | `spirit/element/oneShotJobElement/test/script.js` in the row the fields come before the Run button | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/element/oneShotJobElement/script.js` | 0.40 | `spirit/element/oneShotJobElement/test/script.js` it draws one run button and one status line, the task's, and no second of either | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/element/oneShotJobElement/script.js` | 0.40 | `spirit/element/oneShotJobElement/test/script.js` pressed, Run calls the app's run with the argument typed into its field, and the status line shows what the app published of it | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/element/oneShotJobElement/script.js` | 0.40 | `spirit/element/oneShotJobElement/test/script.js` the fields are inside the one-row form, the same bubble as the Run button and the status line: one row, not a box above it | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/element/oneShotJobElement/script.js` | 0.40 | `spirit/element/oneShotJobElement/test/script.js` with nothing picked Run sends the field empty, which a job reads as all: nothing is made up for it | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.40 | `spirit/element/rowForm/test/script.js` given a press, a press of its button calls it and marks the button busy until its answer comes | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.40 | `spirit/element/rowForm/test/script.js` once the answer of press comes, its button is a plain button again | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/script.js` | 0.40 | `spirit/element/test/script.js` Icons, a cgi app, opens with the same dropdown in its title bar | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.40 | `spirit/element/test/script.js` Testicle, whose manifest refuses client mode, opens with no dropdown in its title bar | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.40 | `spirit/element/search/app/detail/test/script.js` in the panel, an app whose element is built on the common part has its element drawn in the Run row's place, a field for each ar | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.40 | `spirit/element/search/app/detail/test/script.js` in the panel, an app whose run takes arguments but whose manifest does not say runArguments keeps the plain Run row: no field | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.40 | `spirit/element/search/app/detail/test/script.js` in the panel, an app whose run takes nothing shows no field, only its Run row | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.40 | `spirit/element/search/app/detail/test/script.js` in the panel, an app with arguments shows one Run button, no second run row | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.40 | `spirit/element/search/app/detail/test/script.js` in the panel, pressed, Run calls the app's run with what was typed into the field, and the status line shows what the app publis | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.40 | `spirit/element/search/app/detail/test/script.js` in the panel, the field of an argument whose type names a face is drawn by that element, and one that names none is a plain inpu | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/script/detail/script.js` | 0.40 | `spirit/element/search/script/detail/test/script.js` for a name that is no production script, the error script.get gives shows below the title, and no search | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/script/detail/script.js` | 0.40 | `spirit/element/search/script/detail/test/script.js` for a script whose own test is on disc, nothing shows in that place | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/script/detail/script.js` | 0.40 | `spirit/element/search/script/detail/test/script.js` for a script with no own test on disc, the own test's name shows in red right under its title | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/script/detail/script.js` | 0.40 | `spirit/element/search/script/detail/test/script.js` mounted with a production script, the script detail's title is the script's full path | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/script/detail/script.js` | 0.40 | `spirit/element/search/script/detail/test/script.js` mounted with no script, the script detail draws its empty box, an empty title, and asks nothing | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/script/detail/script.js` | 0.40 | `spirit/element/search/script/detail/test/script.js` once script.get has answered, the suite search of that script shows below the title | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/script/detail/script.js` | 0.40 | `spirit/element/search/script/detail/test/script.js` when the script's own test is written while the detail is open, the red name goes by itself, with no new mount | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.40 | `spirit/element/search/suite/list/test/script.js` a drawn row follows its suite row: when a success is reported for it, the row shows "green" by itself | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.40 | `spirit/element/search/suite/list/test/script.js` when a failure is reported after that success, the same row shows "still red" by itself | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` a press of Change asks spirit.app.testicle.testicle.rename with the script, the suite, the old title and the typed one | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` a press of the detail's run button asks spirit.app.testicle.run for its script and suite | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` a refused rename says why below the forms, and the title line stays | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` after that flip, its row is the bold one, and the row it replaced is no longer bold | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` each column heading is aligned as the cells of its column | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` each row is drawn by the test row, with its result as an icon and its severity, and no title or file names | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` row 1 is a row form holding the title, with its run button on the right | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` row 2 reads ✏️, the word Title, the input, then its Change button | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` row 2, right under the title's run form, is the row form holding the title input | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` the current row, the newest flip, is drawn bold, and no older row is | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` the detail has a 🏃 run form with a run button for its script and suite | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` the detail shows its full script path and its full suite path | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` the detail's columns are Last run, then the test row's Result and Severity, with no Title, Script or Suite | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` the full script path and then the full suite path come under the limit form that follows the rename form | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/element/search/testicle/detail/test/script.js` the title input holds the test's title and takes no more than 128 bytes | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` a change written into what it watches redraws it | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, its box is empty | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every call it puts on the wire goes through spirit | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every file it asks for is there | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every pictograph it draws lies inside the icon element | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it keeps its height and its width when given far more than it holds | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it never grows its box, and the page never scrolls sideways | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it says no error on the console | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its search keeps the search rules | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its searches are each made with a branch of the store, no rows of their own | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, every input it draws has a maxlength | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, no node of it carries margin, padding or gap in its style attribute, and no <style> block it adds sets them | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, the box it puts into its container declares a constraint: overflow not visible | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` the node answers its DEBUG page for it | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/slider/script.js` | 0.40 | `spirit/element/slider/test/script.js` each boundary lies halfway between two stops: just below it the lower stop is taken, just above it the higher | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/slider/script.js` | 0.40 | `spirit/element/slider/test/script.js` once left, a named stop puts the knob on its own place, the stops evenly apart from end to end: stop k of n at k/(n-1) of the tr | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/slider/script.js` | 0.40 | `spirit/element/slider/test/script.js` with named stops, the first stop is at the left end of the track and the last at the right end, for two, three, four and six nam | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/element/statusBox/test/script.js` a red less in the stream lowers the number in the box again, with no press | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/element/statusBox/test/script.js` a red more in the stream raises the number in the box, with no press | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/element/statusBox/test/script.js` an alarm in the stream puts a red outline on the busy icon and its words in the icon's title | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/element/statusBox/test/script.js` an empty alarm in the stream takes the words and the outline away | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/element/statusBox/test/script.js` its mode and busy icons are drawn at 2em, twice the font size of its container | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/element/statusBox/test/script.js` its mode and busy icons stand vertically centred in the bubble | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/element/statusBox/test/script.js` the blue box is built as the big red one: its number 2em, the box 3em wide | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/element/statusBox/test/script.js` the red box is a fixed 3em wide | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/element/statusBox/test/script.js` the red box's number is double large: 2em, twice the font size of the bar, as its icons are | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/element/statusBox/test/script.js` the status bar shows the number of reds the stream brings in a red box | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/element/statusBox/test/script.js` the whole status block is one shared bubble holding the icons, and its icons stand in a block on the left | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/element/statusBox/test/script.js` with blues and no reds only the blue box is seen | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/element/statusBox/test/script.js` with no blues in the stream the blue box is not seen, and the red box keeps its number | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/element/statusBox/test/script.js` with no job running the bar shows no job icon | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/element/statusBox/test/script.js` with no reds in the stream the red box is not seen | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/element/statusBox/test/script.js` with the stream setting auto the box shows 🤖 by itself, and set back to interactive it shows 🖖 | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it keeps its height and its width when given far more than it holds | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its searches are each made with a branch of the store, no rows of their own | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, every input it draws has a maxlength | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/table/list/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` a change written into what it watches redraws it | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/table/list/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, it lets every subscription it made go | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/table/list/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/table/list/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/table/list/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it keeps its height and its width when given far more than it holds | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/table/list/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/table/list/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its searches are each made with a branch of the store, no rows of their own | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/table/list/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, every input it draws has a maxlength | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/table/list/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/table/model/list/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/table/model/list/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/table/model/list/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/testicleSetting/script.js` | 0.40 | `spirit/element/testicleSetting/test/script.js` a press sends the other mode, so the node is auto and the switch follows the stream | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/testicleSetting/script.js` | 0.40 | `spirit/element/testicleSetting/test/script.js` a second press sends interactive back | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/testicleSetting/script.js` | 0.40 | `spirit/element/testicleSetting/test/script.js` its switch shows the node's preference, interactive at the start | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/fs/dataset/script.js` | 0.40 | `spirit/fs/dataset/test/script.js` a child process that requires spirit/fs/dataset/script.js alone holds the whole tree in the spirit.fs branch of spirit.client, m | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/fs/dataset/script.js` | 0.40 | `spirit/fs/dataset/test/script.js` a file, spirit/app/desk/server/script.js, is a row with app false and no api field | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/fs/dataset/script.js` | 0.40 | `spirit/fs/dataset/test/script.js` a folder holding api.js and data.js, no script.js and no manifest, is a row with branch false and app false, and no api field (g | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/fs/dataset/script.js` | 0.40 | `spirit/fs/dataset/test/script.js` a folder that gains script.js and client/script.js turns branch true in the caller's dataset | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/fs/dataset/script.js` | 0.40 | `spirit/fs/dataset/test/script.js` a page on the node holds the whole servable tree in the spirit.fs branch of its spirit.client | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/fs/dataset/script.js` | 0.40 | `spirit/fs/dataset/test/script.js` spirit/app/desk, holding manifest.json, is a row with app true | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/fs/dataset/script.js` | 0.40 | `spirit/fs/dataset/test/script.js` spirit/app/job, holding manifest.json and no job.js, is a row with app true | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/fs/dataset/script.js` | 0.40 | `spirit/fs/dataset/test/script.js` spirit/app/testicle, holding script.js, client/script.js and manifest.json, is a row with app true and branch true, and no api f | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/fs/dataset/script.js` | 0.40 | `spirit/fs/dataset/test/script.js` spirit/fs, holding script.js and client/script.js and no manifest, is a row with branch true and app false, and no api field | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/fs/dataset/script.js` | 0.40 | `spirit/fs/dataset/test/script.js` the same folder losing its client/script.js turns branch false again | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/fs/fileSystem/script.js` | 0.40 | `spirit/fs/fileSystem/test/script.js` asked to delete a folder, spirit/element, the node refuses it 400, and the folder stays | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/fs/fileSystem/script.js` | 0.40 | `spirit/fs/fileSystem/test/script.js` in the provided node's tree a link to its spirit/state/ is planted, and the module asked there to save through it | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/fs/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` a change written into what it watches redraws it | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` created once more and destroyed, it leaves no listener on window or document, no interval and no element on the page | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, it lets every subscription it made go | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` destroyed, its box is empty | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every call it puts on the wire goes through spirit | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every field it draws stops at its limit, typed past it | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every file it asks for is there | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every pictograph it draws lies inside the icon element | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` every row its searches draw is a row their branch of the store holds | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it keeps its height and its width when given far more than it holds | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it never grows its box, and the page never scrolls sideways | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it says no error on the console | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` it sent writes and watches the store's paths for them | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` its searches are each made with a branch of the store, no rows of their own | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, every input it draws has a maxlength | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, no node of it carries margin, padding or gap in its style attribute, and no <style> block it adds sets them | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` mounted empty, the box it puts into its container declares a constraint: overflow not visible | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/fs/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` while its writes were out it changed only busy marks, disabled buttons and fine print | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/job/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` the node answers its DEBUG page for it | Tuesday, December 15, 2026, 06:21 UTC |
| ❌ | `spirit/job/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` with no element installed, every file it asks for is there | Tuesday, December 15, 2026, 06:21 UTC |
| ❌ | `spirit/job/client/script.js` | 0.40 | `spirit/testicle/run/browser/script.js` with no element installed, it says no error on the console | Tuesday, December 15, 2026, 06:21 UTC |
| ❌ | `spirit/nodeStore/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/nodeStore/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/relay/dump/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/relay/dump/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/relay/dump/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it requires spirit.js first | Friday, December 18, 2026, 07:19 UTC |
| ❌ | `spirit/relay/dump/script.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict', takes spirit first, and loads the tree only through spirit.requireScript | Friday, December 18, 2026, 07:19 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/test/script.js` in node, a folder's script.js stands at its folder's own name, and is that answer itself | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/test/script.js` in node, a script.js exposing a bare string is refused | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/test/script.js` in node, a script.js exposing a function is refused, and nothing is placed at its folder's name | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/test/script.js` in node, a stand-in put into the module cache for a script is what requireScript answers, at that script's place | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/test/script.js` in node, requireScript answers what a script.js sets as module.exports | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/test/script.js` in node, the folder's other script stands under its script.js, which stays where it was | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/test/script.js` on a page, a folder's script.js stands at its folder's own name, and is that answer itself | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/test/script.js` on a page, a script.js exposing a bare string is refused | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/test/script.js` on a page, a script.js exposing a function is refused, and nothing is placed at its folder's name | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/test/script.js` on a page, requireScript answers what a script.js sets as module.exports | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/test/script.js` on a page, the folder's other script stands under its script.js, which stays where it was | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Friday, December 18, 2026, 07:19 UTC |
| ❌ | `spirit/server/script.js` | 0.40 | `spirit/server/test/script.js` asked spirit.branch, the node answers a sorted list of the dotted names of its branches with a permitted verb, nothing else | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.40 | `spirit/server/test/script.js` asked spirit.verb with a branch, the node answers that branch's permitted verb names, sorted, as its own script.js hands them ou | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.40 | `spirit/server/test/script.js` it serves spirit/zzloaded/script.js and its spirit/zzloaded/server/script.js alike, a file of the tree as on github, and refuses | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.40 | `spirit/server/test/script.js` its spirit.branch answer leaves out spirit.zzloaded, a branch with no node work, whose verbs no call reaches | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.40 | `spirit/server/test/script.js` its spirit.branch answer names no spirit.relay: a node does not serve the relay branch | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.40 | `spirit/server/test/script.js` its spirit.branch answer names no zzold: a folder of the old branch shape, api.js and data.js and no script.js, is no branch | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.40 | `spirit/server/test/script.js` the launcher, spirit/server/script.js, with --node and --port, starts a node on that port | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.40 | `spirit/server/test/script.js` the launcher, spirit/server/script.js, with no mode and --port, starts a node on that port | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.40 | `spirit/server/test/script.js` the peer branch hands out its verbs from spirit/peer/script.js: post and acquire | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.40 | `spirit/server/test/script.js` the provided node comes up with planted trunk branches: spirit/zzloaded, a folder of the old shape spirit/zzold, and a marked sp | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.40 | `spirit/server/test/script.js` with a run://index.html in the node's tree, "/" answers it, byte for byte | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.40 | `spirit/server/test/script.js` with a run://index.html in the node's tree, /spirit/shell/face.html still answers face.html | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.40 | `spirit/server/test/script.js` with an app switched off, asked spirit.branch, the node leaves that app out | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.40 | `spirit/server/test/script.js` with an app switched off, asked spirit.verb with that branch, the node names none of its verbs | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.40 | `spirit/server/test/script.js` with run://index.html taken away again, "/" answers face.html | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/testicle/headLessChrome/script.js` | 0.40 | `spirit/testicle/headLessChrome/test/script.js` handed a node and a Chrome, scratchNode and chromePage start neither, and answer the handed ones with the tree and servers | Tuesday, December 15, 2026, 06:52 UTC |
| ❌ | `spirit/testicle/headLessChrome/script.js` | 0.40 | `spirit/testicle/headLessChrome/test/script.js` startNodeOn starts a node on a tree lab handed out, and refuses a run it did not hand out | Friday, December 18, 2026, 06:30 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every spirit.requireScript of a written path names a file that exists | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` no code, test or document names shell/js | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/testicle/run/none/script.js` | 0.40 | `spirit/testicle/run/none/script.js` no tracked file names one of the six folders in mixed case, by path or by content | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/testicle/test/any/branchRules/script.js` | 0.40 | `spirit/testicle/test/any/branchRules/test/script.js` a new-shape branch the node serves as its script.js says keeps the node part: placed, named in the api list, its verbs, its clie | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/testicle/test/any/branchRules/script.js` | 0.40 | `spirit/testicle/test/any/branchRules/test/script.js` judged against that node, its verbs and its placing are red | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/testicle/test/any/branchRules/script.js` | 0.40 | `spirit/testicle/test/any/branchRules/test/script.js` the node handed to each script's run is up | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/testicle/test/any/pollutionRules/script.js` | 0.40 | `spirit/testicle/test/any/pollutionRules/test/script.js` a node script that assigns a name onto global is red on the global object check | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/any/pollutionRules/script.js` | 0.40 | `spirit/testicle/test/any/pollutionRules/test/script.js` a node script that hands out its value through module.exports alone is green on the global object check | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/any/pollutionRules/script.js` | 0.40 | `spirit/testicle/test/any/pollutionRules/test/script.js` a script that builds no temp path is green on the temp check | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/any/pollutionRules/script.js` | 0.40 | `spirit/testicle/test/any/pollutionRules/test/script.js` a script that calls the system temp folder directly is red on the temp check | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` after the run the provided node answers again, its environment.json as it was | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` every element after the hung script is judged, its results standing in testicle from this run | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` the first element's result stands in testicle while the run still goes | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` the hung script is judged red | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` the real tree holds no plant after the run: the planted path is not there | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` the run ends by itself, within four minutes | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` the whole run starts no Chrome: it takes the one provided | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.40 | `spirit/testicle/test/app/browser/mountRules/test/script.js` the whole run starts one node | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` a change written into a row of true or false fields alone redraws the element that draws it | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` after the run the provided node answers again, its environment.json as it was | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` an element that declares a const outside any function is judged red for polluting the window | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` an element that declares a var outside any function is judged red for polluting the window | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` every element after the hung script is judged, and its results stand in testicle from this run | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the first element's result stands in testicle while the run still goes | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the hung script is judged red | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the real tree holds no plant after the run: none of the planted paths is there | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the run ends by itself, within four minutes | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the same element with every name inside its one function is judged green | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the whole run starts no Chrome: it takes the one provided | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.40 | `spirit/testicle/test/browser/pageRules/test/script.js` the whole run starts one node | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/testicle/test/browser/placeRules/script.js` | 0.40 | `spirit/testicle/test/browser/placeRules/test/script.js` a planted script that stands at its place loads on a page and keeps the rule | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/browser/placeRules/script.js` | 0.40 | `spirit/testicle/test/browser/placeRules/test/script.js` a planted script that takes itself off its place loads on a page and is red | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/node/placeRules/script.js` | 0.40 | `spirit/testicle/test/node/placeRules/test/script.js` a planted script that answers at once with its value keeps the rule | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/node/placeRules/script.js` | 0.40 | `spirit/testicle/test/node/placeRules/test/script.js` a planted script that answers with a promise is red | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/node/placeRules/script.js` | 0.40 | `spirit/testicle/test/node/placeRules/test/script.js` the handed node is taken once for all the scripts, no node of its own started | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/node/placeRules/script.js` | 0.40 | `spirit/testicle/test/node/placeRules/test/script.js` the module judges the planted scripts on the one node it is handed, as a runner hands it | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.40 | `spirit/testicle/testReport/test/script.js` a best time above the fixed number never loosens it: 1500 ms past a 1000 ms fixed limit is red | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.40 | `spirit/testicle/testReport/test/script.js` a test inside its fixed limit passes and says nothing of needing more | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.40 | `spirit/testicle/testReport/test/script.js` a test that runs past five times its best time, and past 2 s, is red, as a hang | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.40 | `spirit/testicle/testReport/test/script.js` a test that takes as long as its best time passes | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.40 | `spirit/testicle/testReport/test/script.js` a test with a best time gets no step: 1500 ms against a best of 100 ms is red | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.40 | `spirit/testicle/testReport/test/script.js` a test with no best time keeps its fixed number and passes | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.40 | `spirit/testicle/testReport/test/script.js` a test with no time that never answers is red, a hang | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.40 | `spirit/testicle/testReport/test/script.js` a test with no time that takes 1500 ms against its fixed 1000 is red at once: one try, no doubled limit | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.40 | `spirit/testicle/testReport/test/script.js` a test with no time that takes 2500 ms is red, a hang | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.40 | `spirit/testicle/testReport/test/script.js` a test with no time that takes 3600 ms is red, a hang, as at 2500 ms | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.40 | `spirit/testicle/testReport/test/script.js` a tiny best time gives a limit of 2 s: 2400 ms is red | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.40 | `spirit/testicle/testReport/test/script.js` a tiny best time never gives a limit below 2 s: 1500 ms passes | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/type/object/responseFormat/script.js` | 0.40 | `spirit/type/object/responseFormat/test/script.js` its defaultValue and {type: json_object} pass the argument check | Tuesday, December 15, 2026, 07:25 UTC |
| ❌ | `spirit/type/string/ID/script.js` | 0.40 | `spirit/testicle/run/none/script.js` all of them hold the shape | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/type/string/ID/script.js` | 0.40 | `spirit/testicle/run/none/script.js` every one takes spirit.js first, or is page code | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/type/string/wordSelect/script.js` | 0.40 | `spirit/type/string/wordSelect/test/script.js` isValid answers true, the boolean, for "", "get", "item.files.add", "a".repeat(32) | Monday, December 14, 2026, 21:45 UTC |
| ❌ | `spirit/zz/code.js` | 0.40 | `spirit/testicle/run/none/script.js` every file in a test folder matches a production file: none is garbage | Friday, December 18, 2026, 07:19 UTC |
| ❌ | `spirit/zz/code.js` | 0.40 | `spirit/testicle/run/none/script.js` it starts with 'use strict', takes spirit first, and loads the tree only through spirit.requireScript | Friday, December 18, 2026, 07:19 UTC |
| ❌ | `spirit/api/openaichat/client/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 05:41 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` a body that names no model is sent with none | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` a call to an api with no pairing is refused | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` a chat with no thinking is sent exactly as before, and its reply's thinking is empty | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` a request of 200 KB is taken and sent whole | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` a row of no plugin is sent no thinking field and no budget, effort on as reasoning_effort medium, and the reply's thinking is em | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` a scratch node comes up | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` a stand-in provider is up, with a default pairing on one row and a second pairing on another | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` a streamed answer is collected whole, and nothing is added to the request | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` after a call neither the pairing nor its provider holds a total | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` an effort name the default list, off and on, does not hold is refused naming the effort, and nothing goes to the provider | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` complete naming a row goes to that row's url | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` complete naming no row asks the default row's url for a chat completion, on this machine | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` effort off sends a row of no plugin nothing of thinking, and the chat works | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` models answers the provider's status and its list as it sends it, finished | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` models naming a row asks that row's url | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` models naming no row asks the default row's url for its model list, with its key | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` moving the default sends the same call to the other row | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` once its last pairing is deleted, the api leaves the branch list | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` the body goes as the caller gave it, its model and its messages | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` the branch holds the verbs complete and models | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` the key is nowhere in what models answers | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` the key is nowhere in what the caller gets | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` the provider that refused is flagged unusable | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` the row's key is sent the way the OpenAI shape takes it | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` what complete resolves to holds no cost | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` what complete resolves to holds the provider's status and its whole answer as text, finished | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` with a default pairing, the api is in the branch list, and without one it was not | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/script.js` | 0.20 | `spirit/api/openaichat/test/script.js` with a spoiled key the provider's refusal comes back, and no key with it | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/api/openaichat/server/script.js` | 0.20 | `spirit/api/openaichat/server/test/script.js` a scratch node comes up with a pairing of a stand-in provider | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/api/openaichat/server/script.js` | 0.20 | `spirit/api/openaichat/server/test/script.js` complete reaches the provider the same way | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/api/openaichat/server/script.js` | 0.20 | `spirit/api/openaichat/server/test/script.js` complete with no body is refused and reaches no provider | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/api/openaichat/server/script.js` | 0.20 | `spirit/api/openaichat/server/test/script.js` models reaches the provider and answers its status, text and finished | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` a call that breaks icons's verb file, with text 42 instead of words, is refused 400 | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` a new cgi app's verb run answers started at once, with the pid of its process | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` icons is switched on and no permanent process runs its cgi script | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` icons's interface, its script.js, names its verbs | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` no run of icons' cgi script is left running after the six calls | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` of six calls of icons' icon.search asked at once, each is answered | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` once the run has ended, run is taken again | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` runs of icons' cgi script were seen while the calls were answered | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` spirit.branch names icons, a one-shot app, and starts no run of its cgi script | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` spirit.branch names the permanent row, zzbig, beside icons | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` that call was refused by the node by icons's verb file, with no run of icons started for it | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` that other verb was answered by a process of its own: the run had let go of the app's pipe | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` that other verb's process ends at its answer, as every call but run does | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` the owner's big answer, larger than one answer may be, comes back whole on loopback | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` the permanent zzbig runs as spirit/server/app/script.js with its path | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` the process list finds the permanent zzbig server running, once | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` the provided node, started again with zzbig and zzcgi planted in its tree, comes up with its zzbig server | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` the run finishes its work after its answer: its mark is written, then its process ends | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` the run is not ended at its answer: its process still works after it answered | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` the run started for the good call after it is spirit/server/app/script.js with icons's path | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` there are never two runs of icons' cgi script at once | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` while that run goes, a second run is refused at once, well under the 12 s | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/adapter/script.js` | 0.20 | `spirit/app/adapter/test/script.js` while that run goes, another verb of the app is let through and answered | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` a bundle of the node's is added | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` a closed tab leaves no listener | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` a model row opens a tab named by its icon and label, and it is active | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` a node's bundle opens a tab reading its name, "zzNodeBundle", alone | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` a persona is added | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` a persona picked opens its chat as a tab named by the chat icon and the persona, and it is active | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` a persona row opens a tab named by its icon and label, and it is active | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` a tab opened again has one listener for the tab and one for its editor | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` a tab reading "new persona*" opens, and is active | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` its label is filled | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` nothing threw in the page | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` once saved, the new tab's header is the row's | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` pressing that row in the list activates it: no second tab | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` showing another tool closes none of the open tabs | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` the "new persona*" tab is gone | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` the Agent app opens | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` the agent server answers, and a model stands | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` the bundle's tab closes itself too when its bundle is deleted | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` the close button takes the model's tab away | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` the model is still there | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` the model row's tab has a close button | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` the model's header follows its row | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` the model's tab is active again, and alone | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` the node's bundle tab is in plain print, not italic | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` the persona row's tab has a close button | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` the persona's own tab is still there beside its chat | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` the tabContainer has no tabs yet | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` three more presses on an open row add no listener | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/element/script.js` | 0.20 | `spirit/app/agent/element/test/script.js` with nothing opened, a tabContainer stands in the centre | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` a callback that nothing answers is tried again, and lands when the app is back, the model asked once | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` a higher model the provider says is not loaded is followed by the next one | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` a job with a token limit sends it to the model as max_tokens | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` a job with maxTokens 5, run on a model that answers at length: the head says "cut short", and the reply is what came | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` a job with no temperature, or -1, asks the model with no temperature in the request | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` a job with none sends no max_tokens | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` a job with temperature 0 asks with temperature 0, a value | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` a job with temperature 0.3, run, asks the model with temperature 0.3 | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` a model at 0 is never used: the one rated above 0 answers, and the others are not asked | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` a model the provider says is not loaded is not switched to: the line names the loaded one | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` a rated model whose call fails: the line says "Not answered: no rated model answered", and why | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` a run answers {run} at once, while its model still works | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` a scratch node with the agent and the desk on, and a model of each of five stand-in pairings and a dead one | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` a variable of the header that gets no value refuses the run, naming it, and the model is not asked | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` an answer that ended by itself is written whole, from the head and the answer | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` an answer too long for a chat line is followed by one line saying it was not delivered, and why | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` characters a chat line refuses are taken out of the answer, line breaks and tabs kept | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` every model the fill added starts at useProbability 0 | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` every rated model unreachable or not loaded: the line says "Not answered: no rated model answered", then each one's why, the loa | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` the busy model's long request still answers when it is done | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` the head's mode is one of "answered", "cut short" and "not answered" | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` the higher model busy with a long request, run twice: the second says "not answered, busy" at once, and no other model was asked | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` the higher model unreachable: the line names the next one | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` the model is asked one message, the header with its variables filled, a value as it is; no history, no tools | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` the other way round, the line names the other one | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` the reply the callback is handed is {head, reply}: the head names job, model and provider, mode "answered", a UTC startTime and  | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` tokensIn and tokensOut are non-negative integers the provider reported, or both left out | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` two models at the same useProbability: the one with the lower label is asked first | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` two models rated differently: the line names the higher one, and only it is asked | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` when the model is done, longer than the node gives an app, the callback lands the line: from: job/model/provider, a blank line,  | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` with every model at 0 the head says "not answered" and why, "no model is rated above 0" | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/run/script.js` | 0.20 | `spirit/app/agent/run/test/script.js` with every model at 0 the line says "Not answered: no model is rated above 0", and no model is asked | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a deleted pairing leaves its model listed until the next fill | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a fill naming no provider of the chat api is refused, provider-failed | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a model added with no useProbability starts at 0, and keeps the one it is added with | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a model keeps the task its provider names for it, empty when it names none | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a model keeps the useProbability it is set, and get and search both answer it | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a model row keeps offer, the pairing it came from, and no providerId | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a model shown in a search carries offerIcon, its pairing's icon | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a model shown in a search carries task | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a model the picked provider no longer lists is removed by fill | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a persona added with no temperature holds -1, and get answers it | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a persona keeps the temperature it is added with and set to, 0 and -1 included, and get and search answer it | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a persona naming a provider is refused | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a persona table made before temperature gets the column at start, its rows kept, at -1 | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a persona takes a model | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a picked provider that refuses is refused provider-failed, saying why, its models kept | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a picked provider whose list is not in within a few seconds is refused provider-failed, saying why, its models kept | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a provider that lists no model keeps the models it had | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a second fill with the same list adds and removes nothing | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a task the provider names for a model already listed is written by the next Ask, the row kept | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a task the provider names no more is emptied by the next Ask | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a temperature of 3 or below 0 other than -1, or no number, is refused naming the field, by add and by set, and the persona keeps | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` a useProbability below 0, above 1 or no number is refused, and the model keeps the one it had | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` an agent model table made before useProbability gets the column at start, its rows kept, at 0 | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` an agent table made before task gets the column at start, its rows kept with nothing in it | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` every model a fill added has useProbability 0 | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` fill asks no other provider than the picked one | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` fill of a picked provider adds its models alone, and answers added, removed and no failure | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` fill of the other provider adds its models and leaves the first's | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` fill with nothing picked asks every chat provider, and adds what each lists | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` the agent answers no provider verb any more | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` the next Ask writes the task into it | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` the next fill, of another provider, removes the models of what is gone | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` the provided node is up with the agent on, its agent table new, and two pairings of a stand-in provider | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` with no chat provider left, fill with nothing picked removes the gone models | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` with nothing picked and none answering, fill is refused provider-failed, saying why, the models kept | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` with nothing picked, a provider that refuses is named in failed with why, its models kept, and the others' arrive | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/script.js` | 0.20 | `spirit/app/agent/test/script.js` with nothing picked, a provider too slow is named in failed, its models kept, and the others' arrive | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` a Chrome page opens on the node and has its spirit | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` a restarted node starts the active agent's server | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` above the DEBUG row, the panel shows the agent's icon, then its label | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` after all that, no sidecar of the agent stands anywhere | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` after the restart, the agent's tile opens the app | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` before the agent is activated, its verbs are not answered | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` before the agent is activated, no server job of it runs | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` it reaches the page's agent branch, its reads at spirit.app.agent.client, with no reload | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` its rows are kept in spirit/state/app/agent/data/ | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` its server runs as a live job under the agent app's id | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` its tile opens the app | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` no code of the agent names its old folders | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` no code or test of the agent names a sidecar | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` no config.json of the agent's own is written | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` no uncaught error was thrown on the page during the whole suite | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` once Activate is pressed, the server answers its verbs | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` once Deactivate is pressed, the server stops | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` once the agent is deactivated, its verbs are not answered | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` pressing the DEBUG row turns the agent's DEBUG on | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the agent has no tile yet | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the agent's row has a Deactivate button, and it is pressed | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the agent's row has an Activate button, and it is pressed | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the agent's row is in the appSelector's pane | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the app's close button puts the app out of view | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the closed app opens again from its tile | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the deactivated agent's row stays in the pane | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the deactivated agent's tile goes | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the model table shows the model row the test planted | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the node keeps the agent's DEBUG in spirit/state/app/agent/node.json | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the panel then says turn off DEBUG | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the persona row made before the restart is there | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the persona table shows the persona row the test planted | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the provided node is up, the agent switched off on it | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the server adds one more persona | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the server takes a model and a persona | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the server tool's panel shows serverDEBUG, saying turn on DEBUG Agent | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the server's tool shows ⚙ | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/agent/server/script.js` | 0.20 | `spirit/app/agent/server/test/script.js` the tick box is not on the page | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/chat/element/script.js` | 0.20 | `spirit/app/chat/element/test/script.js` a scratch node comes up with chat switched on and its face page open in Chrome | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/element/script.js` | 0.20 | `spirit/app/chat/element/test/script.js` at mount it asks spirit.app.chat.chats.search | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/element/script.js` | 0.20 | `spirit/app/chat/element/test/script.js` destroy empties its container | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/element/script.js` | 0.20 | `spirit/app/chat/element/test/script.js` it draws its contacts pane, the contact search | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/element/script.js` | 0.20 | `spirit/app/chat/element/test/script.js` it loads through spirit.requireScript and mounts, answering an object with a destroy | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/element/script.js` | 0.20 | `spirit/app/chat/element/test/script.js` it never asks a verb of chatClerver | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/element/script.js` | 0.20 | `spirit/app/chat/element/test/script.js` its lines are the branch spirit.app.chat's cache, read at its client's path, spirit.app.chat.client | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/element/script.js` | 0.20 | `spirit/app/chat/element/test/script.js` the chat's input says Enter sends, Shift+Enter a new line | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/element/script.js` | 0.20 | `spirit/app/chat/element/test/script.js` the page threw nothing | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` a line too large to travel is refused at the door, by its type, with a code | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` a line with no to is refused, as the caller's error | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` a line with the needle is written, then the first 500 lines after it | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` a scratch node of its own comes up for this suite | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` a search by them finds nothing, because nothing was received | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` a search for hello by me finds the line written | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` chat.db is in the node's state, in spirit/state/app/chat/data/ | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` chat.read before a line's UTC time answers the line before it, and after the first line's time the one after | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` chat.read holds the line as written here, with seq 1 and its text, marked unsent | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` chats.search answers no chat at the start | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` chats.search now has that chat, and its newest line is the one written | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` its job spirit.app.chat is running | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` line.write answers seq 1, refused or pending, because nobody took it | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` neither refused line was kept, and the chat holds its two lines | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` no chatClerver verb is a verb of this node, because the branch is chat | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` switched on, the server answers spirit.app.chat.chats.search | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` the line is also the grant to answer, so K may call spirit.app.chat.line.receive | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/chat/engine/script.js` | 0.20 | `spirit/app/chat/engine/test/script.js` the next line is seq 2 | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/app/chat/script.js` | 0.20 | `spirit/app/chat/test/script.js` an argument it does not list is refused 400 | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/script.js` | 0.20 | `spirit/app/chat/test/script.js` asked for the branch spirit.app.chat, the node answers a list holding every verb of chat's interface file | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/script.js` | 0.20 | `spirit/app/chat/test/script.js` asked for the old branch chatClerver, the node answers no verb | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/script.js` | 0.20 | `spirit/app/chat/test/script.js` chat.read without the peer it requires is refused 400 | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/script.js` | 0.20 | `spirit/app/chat/test/script.js` line.write without the to it requires is refused 400 | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/script.js` | 0.20 | `spirit/app/chat/test/script.js` on a scratch node with the chat app switched on, the chat server answers | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/script.js` | 0.20 | `spirit/app/chat/test/script.js` spirit.app.chat.chat.read is a verb of the node | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/script.js` | 0.20 | `spirit/app/chat/test/script.js` spirit.app.chat.chat.search is a verb of the node | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/script.js` | 0.20 | `spirit/app/chat/test/script.js` spirit.app.chat.chats.search is a verb of the node | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/script.js` | 0.20 | `spirit/app/chat/test/script.js` spirit.app.chat.line.receive is a verb of the node | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/script.js` | 0.20 | `spirit/app/chat/test/script.js` spirit.app.chat.line.write is a verb of the node | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/server/script.js` | 0.20 | `spirit/app/chat/server/test/script.js` Chat has a tile, switched on | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/server/script.js` | 0.20 | `spirit/app/chat/server/test/script.js` its server answers spirit.app.chat.chats.search | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/server/script.js` | 0.20 | `spirit/app/chat/server/test/script.js` its tile opens the chat, with its input there | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/server/script.js` | 0.20 | `spirit/app/chat/server/test/script.js` its tile shows 💬 | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/server/script.js` | 0.20 | `spirit/app/chat/server/test/script.js` the app selector's tiles are drawn on a page | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/server/script.js` | 0.20 | `spirit/app/chat/server/test/script.js` the page threw nothing | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/chat/server/script.js` | 0.20 | `spirit/app/chat/server/test/script.js` the process the node runs for it is spirit/app/chat/server/script.js | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/client/script.js` | 0.20 | `spirit/app/client/test/script.js` a new app.label for the app is taken | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/client/script.js` | 0.20 | `spirit/app/client/test/script.js` a scratch node comes up with a Chrome page on its face | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/client/script.js` | 0.20 | `spirit/app/client/test/script.js` before the job the tiles draw apps | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/client/script.js` | 0.20 | `spirit/app/client/test/script.js` every row of the app the cache held after the job carries the node row's fields and no other, no run or runOnly | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/client/script.js` | 0.20 | `spirit/app/client/test/script.js` no helper on spirit.app or on an app it holds is a word | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/client/script.js` | 0.20 | `spirit/app/client/test/script.js` once the apps job has reached the page, the app's tile shows its new label | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/client/script.js` | 0.20 | `spirit/app/client/test/script.js` spirit.app holds keys, and no app in it has a createApp, monitor's being its element.js | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/client/script.js` | 0.20 | `spirit/app/client/test/script.js` the app search and the app detail load | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/client/script.js` | 0.20 | `spirit/app/client/test/script.js` the app's detail shows Activate | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/client/script.js` | 0.20 | `spirit/app/client/test/script.js` the apps job reached the page, and the app's held row now says its new label | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/client/script.js` | 0.20 | `spirit/app/client/test/script.js` the apps job wrote the app's row | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/client/script.js` | 0.20 | `spirit/app/client/test/script.js` the cgi app's detail shows Activate, switched on like any other app | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/client/script.js` | 0.20 | `spirit/app/client/test/script.js` the cgi app's row in the app cache, as the apps job left it, says cgi true and carries the node row's fields | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/client/script.js` | 0.20 | `spirit/app/client/test/script.js` with no list on the page, a second apps job reached it | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/cognitivejob/element/script.js` | 0.20 | `spirit/app/cognitivejob/element/test/script.js` a scratch node comes up and its face page opens in Chrome | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/cognitivejob/element/script.js` | 0.20 | `spirit/app/cognitivejob/element/test/script.js` destroy leaves its container empty | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/cognitivejob/element/script.js` | 0.20 | `spirit/app/cognitivejob/element/test/script.js` its create(container), handed a container, answers an object with a destroy | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/cognitivejob/element/script.js` | 0.20 | `spirit/app/cognitivejob/element/test/script.js` mounted, it shows the editor's file picker, a search field | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/contact/element/script.js` | 0.20 | `spirit/app/contact/element/test/script.js` a Chrome page opens | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/contact/element/script.js` | 0.20 | `spirit/app/contact/element/test/script.js` a contact's detail no longer shows the inbound and outbound counters | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/contact/element/script.js` | 0.20 | `spirit/app/contact/element/test/script.js` after app.active switches it off, its tile is still there | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/contact/element/script.js` | 0.20 | `spirit/app/contact/element/test/script.js` its detail shows no Activate and no Deactivate | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/contact/element/script.js` | 0.20 | `spirit/app/contact/element/test/script.js` its tile opens the app, and under Relays the contact the node knows is listed | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/contact/element/script.js` | 0.20 | `spirit/app/contact/element/test/script.js` no row of spirit.contact.search carries unansweredInbound, inboundPerDay or outboundPerDay | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/contact/element/script.js` | 0.20 | `spirit/app/contact/element/test/script.js` no uncaught error on the page, all the way | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/contact/element/script.js` | 0.20 | `spirit/app/contact/element/test/script.js` spirit.contact.get carries none of those counters either | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/contact/element/script.js` | 0.20 | `spirit/app/contact/element/test/script.js` the face shell has its spirit | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/contact/element/script.js` | 0.20 | `spirit/app/contact/element/test/script.js` the node knows a contact | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/contact/element/script.js` | 0.20 | `spirit/app/contact/element/test/script.js` the provided node is up for this suite | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/contact/element/script.js` | 0.20 | `spirit/app/contact/element/test/script.js` the tiles show Contacts, with nothing pressed | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/desk/element/appHeader/script.js` | 0.20 | `spirit/app/desk/element/appHeader/test/script.js` a scratch node comes up with its DEBUG on | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/desk/element/appHeader/script.js` | 0.20 | `spirit/app/desk/element/appHeader/test/script.js` the header overlaps nothing under it: the content starts below the header | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/desk/element/appHeader/script.js` | 0.20 | `spirit/app/desk/element/appHeader/test/script.js` the header sits at the top of its app's pane, right under the title bar | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/desk/element/appHeader/script.js` | 0.20 | `spirit/app/desk/element/appHeader/test/script.js` the page measures its header | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/desk/element/appHeader/script.js` | 0.20 | `spirit/app/desk/element/appHeader/test/script.js` when the pane is scrolled, the header stays at its top | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` [Current Goal Only] is the only filter on by default | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` a goal and its item, pressed done, are put on the scratch desk | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` a goal and two items are put on the scratch desk | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` after each Close in the List is pressed once, the item is still done and nothing is closed | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` after it was closed, the second item opens with its own details, not its title bar alone | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` each Close in the List then stands armed, waiting for the second press | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` pressing [Current Goal Only] again turns both filters off | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` pressing [Current Goal Only] turns [Goals Only] off | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` pressing [Goals Only] turns [Current Goal Only] off | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` the List draws its filter buttons | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` the List draws the done item's Close | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` the first item opens with its details | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` the first item's row is in the List | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` the first search asks for the current goal alone | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` the page shows the current goal and its item when it opens | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` the second item's row is in the List | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` with [Current Goal Only] on, the List shows the current goal alone | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` with [Goals Only] on, the List shows the goals and no item | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` with [Goals Only] on, the search asks for every goal | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/desk/element/desk/script.js` | 0.20 | `spirit/app/desk/element/desk/test/script.js` with both filters off, the List shows every goal's items | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` Files covers all of the tiles, with one bar in view reading 📁 Files | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` Files has no title line and is named only once, in its bar | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` Save sits in a bubble of the kind rowForm uses | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` a Chrome page opens for this suite | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` a file of unknown kind is no longer 📄 | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` a folder's press opens nothing over the list | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` a name is found while its folder is shut | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` a press opens it, and its files show | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` a shut folder is 📁 | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` an open folder is 📂 | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` blob.zzq is shown under one bar in view, ending in its name | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` blob.zzq opens in fstat, its facts shown | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` blob.zzq shows in fstat alone, with no text and no media | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` clip.mp4 has one bar, 📹 Media Viewer: clip.mp4, with the file's own icon | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` clip.mp4 is shown apart from fstat, its name only in the bar and no facts | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` clip.mp4 opens in the media viewer, as a video | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` clip.mp4 shows its whole self, the file picker too, and no text | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` create(container) draws into it and answers { destroy }, and destroy leaves it empty | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` fstat has no Open with in it | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` fstat has no name line: blob.zzq is named once, in the bar | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` fstat shows no annotations | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` in a pane 1200 by 300 it is shrunk, not cropped | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` in a pane 1200 by 300 the picture stays inside it both ways, under its bar, still in view | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` in a pane 300 by 200 it is shrunk, not cropped | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` in a pane 300 by 200 the picture stays inside it both ways, under its bar, still in view | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` in a pane 300 by 900 it is shrunk, not cropped | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` in a pane 300 by 900 the picture stays inside it both ways, under its bar, still in view | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` in contents both files holding the word are found, ranked above the files it misses | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` in the pane a text file shows 📜, a video 📹, an image 🌇, an audio file 🔊, a folder 📁 and any other file ❔ | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` its tile opens the list of files, the planted folder in it | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` its ✕ shows the list again | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` notes.txt is named only in the bar, with no title line and no facts | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` notes.txt opens in text, no media | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` pic.png has one bar, 🌇 Media Viewer: pic.png, with the file's own icon | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` pic.png is shown apart from fstat, its name only in the bar and no facts | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` pic.png opens in the media viewer, as an img | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` pic.png shows its whole self, the file picker too, and no text | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` pressing Name again turns the order round | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` song.mp3 has one bar, 🔊 Media Viewer: song.mp3, with the file's own icon | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` song.mp3 is shown apart from fstat, its name only in the bar and no facts | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` song.mp3 opens in the media viewer, as an audio | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` song.mp3 shows its whole self, the file picker too, and no text | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the 2400 by 1600 picture pic.png is opened and drawn | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the Save row is inline and folds: in a pane 120px wide nothing of it goes past its edge | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the face shell opens in that page with its spirit ready | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the facts read top down as MIME type, size, changed and created | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the file with two matches ranks above the one with one | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the list has the toggle | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the list is as it was left, its words kept | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the list is out of view while the file is over it | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the opened text covers all of Files, with one bar in view reading ✏️ Text Editor: notes.txt | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the opened text shows its whole self, the file picker too, also when launched from Files | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the page throws no uncaught error, all the way through | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the pane has the Name, Size and Changed headers, each a sort | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the provided node is up for this suite, the files planted in its tree | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the text opens with the words marked | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the tiles show Files, with nothing pressed | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the tiles show the same icons as the pane | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the toggle turns the rows into tiles | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` the toggle turns the tiles back into the pane | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` what is marked is the word searched | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/file/element/script.js` | 0.20 | `spirit/app/file/element/test/script.js` with no words a folder starts shut, its files not shown | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` Grants has its tile, with nothing pressed | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` Grants' tile opens Grants with its Grants and Bundles tabs | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` a Chrome page opens for the bundle lines | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` a bundle deleted at the door has its tab close by itself | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` a bundle editor with no tabContainer configured lists the bundles with no Edit or Delete either | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` a press on a row throws nothing | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` a row in that bundle editor is pressed | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` a server's bundle has its branches there to read, under its label | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` a server's bundle is planted in the node's database | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` a server's bundle shows no Delete on its branches | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` a server's bundle shows no add form and no Delete row | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` a tab for zzOne opens and is active | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` its Bundles tab is pressed | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` its Grants tab draws the grants panel, configured | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` its element's create draws into the container it is given and answers destroy | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` one press of the Delete row only arms it, and the bundle stays | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` over the tiles one bar is in view, 🔒 Grants | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the Bundles tab is pressed again | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the Grants app's tile is pressed | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the app has its two tabs | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the bundle's tab says "Delete zzOne bundle and entries" | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the bundles pane shows no Delete button | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the bundles pane shows no Edit button | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the close button takes the zzOne tab away | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the deleted bundle's tab closes | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the face page has its spirit | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the node lists Files as intrinsic | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the node lists grants intrinsic, so always active | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the pane lists the bundles | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the provided node is up for the bundle lines | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the provided node is up for the wrapper | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the row of a server's bundle opens | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the second press of the Delete row deletes the bundle | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the shell app is drawn | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the shell draws its tiles, Files among them | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the tab is named owner-bundle, node-zzOne | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the tab of a server's bundle is named owner-bundle | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the tab's close button is small and on the tab's right side | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the wrapper's Chrome page opens | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the wrapper's face page has its spirit | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` the zzOne bundle is still there after its tab closes | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` those words stand in a rowForm below the others, with ❌, the words and a button | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` three bundles of the node's are added | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` zzOne is pressed | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` zzOne pressed again opens no second tab, and its tab is active | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/grants/element/script.js` | 0.20 | `spirit/app/grants/element/test/script.js` zzThree has its tab | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` Icons is switched off | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` Icons is switched on again | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` a scratch node with its own disc comes up with Icons and Desk switched on, and a Chrome page opens | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` after five Adds at once, all five are in the set, none lost to another's write | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` after the Add, its run has ended and no icons.js runs | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` after the runs it is the same job, spirit.app.icons, still open | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` an Add writes the new glyph into spirit/state/app/icons/data/iconSet.json | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` once the list is answered, no icons.js runs | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` runs of icons.js were seen while they were answered | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` seven glyphs the system set does not hold are found | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` spirit.app.icons is an open job | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` switched off, a verb of spirit.app.icons answers app-not-served | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` switched off, nothing runs icons.js | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` switched off, the node's api list names no icons branch | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` switched off, the spirit.app.icons job is no longer open | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` switched on again, the icons branch is back with no restart of the node | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` switched on and idle, no process runs icons.js | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` the Icons tile is there and is pressed | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` the Icons tile opens its face, with an icon to paste, its keywords, comma separated, and Add | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` the glyphs added before the five stay, and the file is whole JSON | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` the node names the five icon verbs of the icons branch, and no verb icon | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` the node's api list names the icons branch | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` the process list finds the permanent desk.js running, once | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/cgi/script.js` | 0.20 | `spirit/app/icons/cgi/test/script.js` two runs of icons.js never happen at once | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` Remove is an armingButton: a first press arms it | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` a change of the icon's keywords writes them | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` a click elsewhere disarms Remove, so the button resets back to its original state | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` a press on the icon's row opens its dialog over the face too | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` a scratch node comes up with Icons switched on, and a Chrome page opens | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` a second page shows the set | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` a second press of Remove removes the icon from the set | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` adding a duplicate leaves the set unwritten | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` adding a glyph already in the set opens its dialog, with its keywords in it and Remove | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` after the disarm still nothing is removed | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` an Add with no icon says paste an icon first | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` an Add with no icon writes nothing | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` an Add writes the new glyph with its keywords, split at the commas | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` an icon deleted elsewhere leaves the other page too | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` closing the dialog brings the face back, with the add row on top | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` destroy empties its container | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` once the icon is removed, its dialog closes | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` the Add asked nothing of the fs branch | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` the Add asked spirit.app.icons.icon.add, the app's own branch | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` the add row carries ➕ | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` the add row has an icon to paste, its keywords, comma separated, and Add | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` the duplicate's dialog is a panel over the whole face, with the glyph on it and the add row under it | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` the first press of Remove removes nothing | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` the icon field comes first, then its keywords | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` the icons element loads through requireScript and mounts with spirit.app.icons.element.create, given a container | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` the list lets the removed icon go with no reload | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` the list shows the new glyph with no reload | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` the list shows the set, with its first glyph among it | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` the other page asked no search of its own for the new glyph | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` the other page shows the second new glyph, added on the first, with no reload | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/element/script.js` | 0.20 | `spirit/app/icons/element/test/script.js` the system set is read, and four glyphs it does not hold are found | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` a delete with no glyph is refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` a duplicate add does not write the set | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` a search of 4000 icons answers some, and more | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` a second add of the same glyph answers added false and names it | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` a set with no glyph is refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` a system icon is deleted from the own set; the system set keeps it | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` a system icon spelled with or without its invisible selector is the same icon | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` add answers added | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` after the refused calls the set is as it was | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` all eight are in the set, none lost to another's write | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` an add with a glyph of spaces is refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` an add with a glyph that is a number is refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` an add with an argument it does not name is refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` an add with an empty glyph is refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` an add with an op among its arguments is refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` an add with keywords that are no list is refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` an add with keywords that are numbers is refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` an add with no glyph is refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` delete of an icon not there changes nothing | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` delete takes it out of the set | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` each item's label is a row holding a glyph and its keywords | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` each of eight adds sent at once answers added | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` every system icon is in it | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` get answers a system icon with its keywords | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` get of an icon not there answers with row left out | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` no half-written file is left beside the set | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` none of these reads wrote spirit/state/app/icons/data/iconSet.json | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` search by a keyword of the first system glyph finds that glyph | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` set of an icon not there changes nothing and adds nothing | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` set writes the new keywords | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` spirit.app.icons.icon.search answers | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` spirit/iconSet.json is not written | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` the answer to the search of 4000 icons fits within one answer's size limit | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` the job holds a row a run published, the moment the add has answered | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` the job spirit.app.icons is there | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` the new glyph is first in the set | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` the old verb icon, asked with an op, is refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` the provided node is up with Icons switched on | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` the rest of the set stands, and the file is whole JSON | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` the set holds the new glyph with its keywords | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` the system set is read, and twelve glyphs it does not hold are found | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/engine/script.js` | 0.20 | `spirit/app/icons/engine/test/script.js` with no own set, search answers the system set, its first glyph among it | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/script.js` | 0.20 | `spirit/app/icons/test/script.js` a call the icons api allows starts a run, and the job names a new pid each time | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/script.js` | 0.20 | `spirit/app/icons/test/script.js` a glyph that is no text is refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/script.js` | 0.20 | `spirit/app/icons/test/script.js` a scratch node comes up with Icons switched on, and a Chrome page opens | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/script.js` | 0.20 | `spirit/app/icons/test/script.js` a verb the icons api does not name is refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/script.js` | 0.20 | `spirit/app/icons/test/script.js` an argument the icons api does not name is refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/script.js` | 0.20 | `spirit/app/icons/test/script.js` an argument the icons api does not name is refused on the page too | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/script.js` | 0.20 | `spirit/app/icons/test/script.js` an op, which icon.search takes no more, is refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/script.js` | 0.20 | `spirit/app/icons/test/script.js` keywords that are no list are refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/script.js` | 0.20 | `spirit/app/icons/test/script.js` on a page, spirit.requireScript of its interface answers icon.search as a function | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/script.js` | 0.20 | `spirit/app/icons/test/script.js` on a page, that icon.search answers a search | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/icons/script.js` | 0.20 | `spirit/app/icons/test/script.js` spirit.verb asked for the icons branch answers a list holding every verb of its interface file | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/info/element/script.js` | 0.20 | `spirit/app/info/element/test/script.js` Info has its tile, with nothing pressed | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/info/element/script.js` | 0.20 | `spirit/app/info/element/test/script.js` Info says nothing could not be loaded | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/info/element/script.js` | 0.20 | `spirit/app/info/element/test/script.js` Info shows its Rotate this node's cipher key button | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/info/element/script.js` | 0.20 | `spirit/app/info/element/test/script.js` Info's tile opens Info with its name and its description field | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/info/element/script.js` | 0.20 | `spirit/app/info/element/test/script.js` Info's ✕ shows the tiles again | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/info/element/script.js` | 0.20 | `spirit/app/info/element/test/script.js` a Chrome page opens | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/info/element/script.js` | 0.20 | `spirit/app/info/element/test/script.js` its element's create draws into the container it is given and answers destroy | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/info/element/script.js` | 0.20 | `spirit/app/info/element/test/script.js` over the tiles one bar is in view, ℹ️ Info | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/info/element/script.js` | 0.20 | `spirit/app/info/element/test/script.js` the face page has its spirit | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/info/element/script.js` | 0.20 | `spirit/app/info/element/test/script.js` the node lists Files as intrinsic | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/info/element/script.js` | 0.20 | `spirit/app/info/element/test/script.js` the node lists info intrinsic, so always active | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/info/element/script.js` | 0.20 | `spirit/app/info/element/test/script.js` the provided node is up | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/info/element/script.js` | 0.20 | `spirit/app/info/element/test/script.js` the shell draws its tiles, Files among them | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/app/introspector/element/script.js` | 0.20 | `spirit/app/introspector/element/test/script.js` a scratch node comes up with a Chrome page open on its face | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/introspector/element/script.js` | 0.20 | `spirit/app/introspector/element/test/script.js` destroying the element empties its container | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/introspector/element/script.js` | 0.20 | `spirit/app/introspector/element/test/script.js` introSpector has a visible tile in the app selector | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/introspector/element/script.js` | 0.20 | `spirit/app/introspector/element/test/script.js` once mounted, the element draws its line for the party self, this node | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/introspector/element/script.js` | 0.20 | `spirit/app/introspector/element/test/script.js` pressing introSpector's tile opens it, showing the party self, this node, and the branch selector | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/introspector/element/script.js` | 0.20 | `spirit/app/introspector/element/test/script.js` the app selector is drawn as tiles on the page | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/introspector/element/script.js` | 0.20 | `spirit/app/introspector/element/test/script.js` the element registers itself on the spirit object, and its create answers an object with a destroy | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/job/element/script.js` | 0.20 | `spirit/app/job/element/test/script.js` Job Monitor has a tile, intrinsic and on | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/job/element/script.js` | 0.20 | `spirit/app/job/element/test/script.js` a row press opens its detail as a layer over Jobs, in the app selector's stack | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/job/element/script.js` | 0.20 | `spirit/app/job/element/test/script.js` a scratch node of its own comes up with a Chrome page on its face | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/job/element/script.js` | 0.20 | `spirit/app/job/element/test/script.js` destroy empties its container | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/job/element/script.js` | 0.20 | `spirit/app/job/element/test/script.js` it registers its element on the spirit object at its path, and its create answers destroy | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/job/element/script.js` | 0.20 | `spirit/app/job/element/test/script.js` its tile opens it, the node's jobs listed | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/job/element/script.js` | 0.20 | `spirit/app/job/element/test/script.js` its ✕ goes one step back, to Jobs | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/job/element/script.js` | 0.20 | `spirit/app/job/element/test/script.js` mounted, it draws the node's jobs, spirit.fs among them | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/job/element/script.js` | 0.20 | `spirit/app/job/element/test/script.js` the app selector draws its tiles | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/job/element/script.js` | 0.20 | `spirit/app/job/element/test/script.js` the page finds the jobs cache at spirit/job/client/script.js, never spirit/app/job/data.js | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` a filter is refused at the door: there are none | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` a folder named after the branch's verb is no app | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` a folder of the old format, its own <name>.json beside <name>.js, is no app: the list leaves it out | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` a folder with no manifest is not one | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` a label the node chose first stays, and the rest is copied | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` a nested app with a long key is planted and its row comes in the app list | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` a new app with a manifest.json, a face and an app server is found, its row read from its manifest | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` a new app's manifest giving no remote leaves its row's remote true | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` a new cgi app is found, its row cgi true with no run or runOnly, no face and no server | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` a second folder with its manifest.json and a face is found: the list follows the tree | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` active false lands in node.json too | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` active true lands in spirit/state/app/agent/node.json | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` after the first activate node.json holds label, icon and active, nothing else | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` an app whose manifest says runArguments true has its element and its row says shellMount false, no tile | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` an app with its face alone, no script.js and client/script.js, has a row with branch false | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` an empty search finds the text editor by its label | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` an intrinsic app with a server is off by default: its row says not active before any press | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` an intrinsic app with a server of its own is found, its row intrinsic true and its server said | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` app.active false does not switch it off: its row still says active | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` app.active false on an intrinsic app with a server is taken: its row says not active and its node.json active false | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` app.active on an intrinsic app is refused, by name | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` app.active refuses an empty key | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` app.active refuses appSelector, no app | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` app.active refuses nosuchapp, no app | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` app.active refuses test, a test folder | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` app.active true on an intrinsic app with a server is taken: its row says active and its node.json active true | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` app.icon refuses an empty key | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` app.icon refuses nosuchapp, no app | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` app.icon writes node.json | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` app.label keeps what else node.json holds | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` app.label refuses an empty key | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` app.label refuses nosuchapp, no app | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` app.label writes node.json | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` app.search answers a list, as other searches do | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` contact's manifest.json says intrinsic true | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` each row is a key and a label | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` its row carries intrinsic true | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` its row says active with no press, and nothing was written for it | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` neither app.label nor app.icon writes the app's own file, its manifest.json | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` neither is active before a press | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` no row but an intrinsic app's says active before a press | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` node.json overrides the app's own file: a search answers the new label | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` once its script.js and client/script.js come, the same row says branch true | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` searching its label finds it | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` the Agent's row carries intrinsic true, as its manifest says (goal/G49.56) | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` the file to ask for is there | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` the first activate copies label and icon from the app's own file, its manifest.json, and no shell | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` the new app's row says its face and its server by its folders: shellMount true, nodeMount true, cgi false, no run or runOnly | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` the new app's row says remote false, as its manifest does | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` the node takes app.active for publishdata, a cgi app; its row says cgi, with no run and no runOnly | Monday, December 14, 2026, 21:51 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` the node takes app.active for pullorigin, a cgi app; its row says cgi, with no run and no runOnly | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` the node takes app.active for pushorigin, a cgi app; its row says cgi, with no run and no runOnly | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` the node's api names jobs, so this question can answer | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` the node's api names the app branch beside the others | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` the plugins are the folders the app rule takes: appSelector and test are not taken for apps | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` the provided node is up, its apps put back to no press: their node.json kept aside | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` the refused app.active writes nothing for the intrinsic app | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` the text editor's row carries its icon | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/manager/script.js` | 0.20 | `spirit/app/manager/test/script.js` words sharing no letter with it still list it: the words only rank, nothing is cut | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.20 | `spirit/app/media/element/test/script.js` a Chrome page opens | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.20 | `spirit/app/media/element/test/script.js` app.active switches the media app on | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.20 | `spirit/app/media/element/test/script.js` destroy leaves its container empty | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.20 | `spirit/app/media/element/test/script.js` in a narrow pane the row folds, with nothing past its edge | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.20 | `spirit/app/media/element/test/script.js` its element's create, given a container, answers an object with destroy | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.20 | `spirit/app/media/element/test/script.js` its tile is there and pressed | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.20 | `spirit/app/media/element/test/script.js` mounted with no file, it shows the file picker | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.20 | `spirit/app/media/element/test/script.js` no uncaught error on the page | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.20 | `spirit/app/media/element/test/script.js` the face shell has its spirit object | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.20 | `spirit/app/media/element/test/script.js` the one bar in view reads its icon and its label, no file picked | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.20 | `spirit/app/media/element/test/script.js` the picker sits in a bubble of the kind rowForm uses | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/media/element/script.js` | 0.20 | `spirit/app/media/element/test/script.js` the provided node is up | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/monitor/element/script.js` | 0.20 | `spirit/app/monitor/element/test/script.js` a scratch node comes up with a Chrome page on its face | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/monitor/element/script.js` | 0.20 | `spirit/app/monitor/element/test/script.js` after destroy, a later reading paints nothing | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/monitor/element/script.js` | 0.20 | `spirit/app/monitor/element/test/script.js` destroy leaves its container empty | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/monitor/element/script.js` | 0.20 | `spirit/app/monitor/element/test/script.js` monitor.js loads on a page | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/monitor/element/script.js` | 0.20 | `spirit/app/monitor/element/test/script.js` opened, it shows the six tiles | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/monitor/element/script.js` | 0.20 | `spirit/app/monitor/element/test/script.js` the page has no spirit.app.monitor.createApp, nor any monitor on spirit.elements | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/monitor/element/script.js` | 0.20 | `spirit/app/monitor/element/test/script.js` the page has spirit.app.monitor.element.create | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/pullorigin/cgi/script.js` | 0.20 | `spirit/app/pullorigin/cgi/test/script.js` a scratch node with pullorigin on, its folder in the tree a clone of its own with a bare origin in the temp folder | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/pushorigin/cgi/script.js` | 0.20 | `spirit/app/pushorigin/cgi/test/script.js` a scratch node with pushorigin on, its folder in the tree a clone of its own with a bare origin in the temp folder | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/app/server/script.js` | 0.20 | `spirit/app/server/test/script.js` active of a key that is no app is refused 404 | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/server/script.js` | 0.20 | `spirit/app/server/test/script.js` active of an intrinsic app is refused 409 | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/server/script.js` | 0.20 | `spirit/app/server/test/script.js` active switches an app on and off, in its node.json and as search shows it, answering no rows | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/server/script.js` | 0.20 | `spirit/app/server/test/script.js` icon empty goes back to the app's own icon | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/server/script.js` | 0.20 | `spirit/app/server/test/script.js` icon of a key that is no app is refused | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/server/script.js` | 0.20 | `spirit/app/server/test/script.js` icon sets the icon search shows for that app, answering no rows | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/server/script.js` | 0.20 | `spirit/app/server/test/script.js` label empty goes back to the app's own label | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/server/script.js` | 0.20 | `spirit/app/server/test/script.js` label of a key that is no app is refused 404 | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/server/script.js` | 0.20 | `spirit/app/server/test/script.js` label sets the label search shows for that app, answering no rows | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/server/script.js` | 0.20 | `spirit/app/server/test/script.js` search with no q answers the node's apps as {items, more}, each label its row as JSON under the item's key | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/server/script.js` | 0.20 | `spirit/app/server/test/script.js` search with q seats every app as with no q, the app it names first | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/server/script.js` | 0.20 | `spirit/app/server/test/script.js` the provided node is up | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/app/testicle/cognitive/job/gaps/script.js` | 0.20 | `spirit/app/testicle/cognitive/job/gaps/test/script.js` the provided node comes up again over planted scripts with their tests and docs, the agent and the app on, a stand-in model rate | Friday, December 18, 2026, 07:09 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` a long name in the status bar is ellipsed, never wrapped | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` a long script name in the status bar leaves the row's height as it was | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` a press on Document opens one more tab, the active one, named by the own md file's full path | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` a press on Script opens one more tab, the active one, showing the script's text in the CodeMirror element, read only | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` a press on Test opens one more tab, the active one, named by the own test's full path | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` a second press on Test, from the script's tab, opens no second tab: the one it opened is made active | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` a set by the verb elsewhere is followed: interactive true shows the toggle on, 🟢, and the monitor 🖖 | Wednesday, December 16, 2026, 09:00 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` at the start the centre holds two tabs, the testicle search and 🔵Cognitive, and neither is closable | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` destroy leaves its container empty | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` it opens a panel in the left pane, titled "⚙ Configuration" | Wednesday, December 16, 2026, 09:00 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` it shows interactive at the start, the default: the toggle on, 🟢 | Wednesday, December 16, 2026, 09:00 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` its switches are the app's toggle form: two toggles, interactive and scriptJson, no Save button, no select | Wednesday, December 16, 2026, 09:00 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` its words say what it switches: interactive or auto | Wednesday, December 16, 2026, 09:00 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` one press of the second toggle sets scriptJson true at the node, and interactive stays as it was | Wednesday, December 16, 2026, 09:00 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` one press of the toggle sends it at once: the node's preference interactive is false, nothing else pressed | Wednesday, December 16, 2026, 09:00 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` scriptJson is off at the start, the default: the node answers scriptJson false | Wednesday, December 16, 2026, 09:00 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` the Document tab fills its pane: what it shows reaches the pane's bottom and right edge | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` the Document tab shows the md file in the mdViewer element: its heading drawn as a heading | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` the Document tab shows the same header info: the three dates | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` the Document tab's markdown is readable: its text, headings and links keep a contrast of at least 4.5 with the ground they stand | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` the Source tab fills its pane: what it shows reaches the pane's bottom and right edge | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` the Test tab fills its pane: what it shows reaches the pane's bottom and right edge | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` the Test tab shows the own test's text in the CodeMirror element, read only | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` the document tab is labelled 📖 and the containing folder's name | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` the monitor row's first icon follows the switch to 🤖 auto | Wednesday, December 16, 2026, 09:00 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` the monitor row's messages are recorded | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` the original script tab of a script.js is labelled 📜 and the containing folder's name | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` the panel names the second switch, scriptJson: the words script and json stand in it | Wednesday, December 16, 2026, 09:00 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` the script source tab is labelled ✏️ and the containing folder's name | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` the stream sets the switch, the toggle drawn off, 🔴 | Wednesday, December 16, 2026, 09:00 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` the test script tab is labelled 🔴 and the containing folder's name | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` the three buttons that open the script, test and document tabs each carry their tab's icon: ✏️ Script, 🔴 Test, 📖 Docum | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` while it classifies, the status bar names the classifier in row 1 and says "<n> of <total>: <script>" in row 2, n counting up | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/app/testicle/element/test/script.js` while it runs a suite, the status bar names the suite in row 1 and its script in row 2 | Wednesday, December 16, 2026, 09:04 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` a scratch node with its DEBUG on and a Chrome page are ready | Wednesday, December 16, 2026, 09:07 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Wednesday, December 16, 2026, 09:05 UTC |
| ❌ | `spirit/app/testicle/element/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` there are scripts under spirit/app/ to judge, a scratch node with their apps' servers on, and a Chrome page | Wednesday, December 16, 2026, 09:06 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/cgi/test/script.js` a look prints nothing: nothing on its stdout or its stderr | Tuesday, December 15, 2026, 07:11 UTC |
| ❌ | `spirit/app/testicle/job/publishdata/cgi/script.js` | 0.20 | `spirit/app/testicle/job/publishdata/cgi/test/script.js` a whole run prints nothing: nothing on its stdout or its stderr | Tuesday, December 15, 2026, 07:11 UTC |
| ❌ | `spirit/app/testicle/script.js` | 0.20 | `spirit/app/testicle/test/script.js` script.js names exactly the nine table verbs, lab.hand, lab.restart and lab.give, the run limits, red, run, runAll, scriptJson.c | Tuesday, December 15, 2026, 07:28 UTC |
| ❌ | `spirit/app/testicle/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` a scratch node with its DEBUG on and a Chrome page are ready | Tuesday, December 15, 2026, 06:01 UTC |
| ❌ | `spirit/app/testicle/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 06:01 UTC |
| ❌ | `spirit/bundle/entry/server/script.js` | 0.20 | `spirit/bundle/entry/server/test/script.js` a path this node does not serve is refused no-such-branch | Tuesday, December 15, 2026, 07:28 UTC |
| ❌ | `spirit/bundle/server/script.js` | 0.20 | `spirit/bundle/server/test/script.js` search narrowed by an owner answers that owner's bundles alone | Tuesday, December 15, 2026, 07:29 UTC |
| ❌ | `spirit/client/script.js` | 0.20 | `spirit/client/test/script.js` no file in the repo names a replaced way, neither running uncached nor the two-level desk branches | Monday, December 14, 2026, 21:50 UTC |
| ❌ | `spirit/client/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` a scratch node with its DEBUG on and a Chrome page are ready | Tuesday, December 15, 2026, 06:06 UTC |
| ❌ | `spirit/client/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 06:06 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` a cgi app's run called from the face runs it | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` a real node has a real face, logged in | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` a relay for the stream is joined and a face is set on it | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` a relay whose owner mark is this node's key is joined and a face is set on it | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` a third relay is joined and no face is asked for | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` at home the desktop shows Text Editor and Media Viewer | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` every app on the home desktop is on the starred face | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` owner.command from the face reaches the door | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` pressing that tile throws nothing in the page | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` spirit.contact.faceable at home puts the star on the relay's row | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` spirit.fs.save from the face writes the file | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the browser holds the login | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the face has its new name on the relay | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the face logs in | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the face logs in there | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the first relay's star is taken off again | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the node holds a face on the relay | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the node joins it by its mail and sets a face | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the node says its key | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the relay has made a face this node never asked for, and logged in to it | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the relay has sent this node its owner's report | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the star is put on at home | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the star is put on at home to check every app | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the star is taken off at home | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the star is taken off at home while the stream is open | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the stream opens and carries the node's file tree | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` the tile of an app it shows is there to press | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` when starred, a first contact appears at home | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` when starred, a job runs and is deleted at home | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` when starred, spirit.contact.face on the relay it is called through is not refused by the face's rule | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` when starred, the bundle reaches the face | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` when starred, the join steps reach the face as the join news of the spirit job | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/contact/faceHome/script.js` | 0.20 | `spirit/contact/faceHome/test/script.js` when starred, the running job reaches the face | Wednesday, December 16, 2026, 08:45 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` a refusal and a throw reach no further: nothing unhandled in the page | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` a refusal, the promise rejecting, makes it plain again too | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` a request that answers no promise leaves it plain | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` a request that answers no promise marks nothing, not even in the instant of its press | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` a request that throws as it is called leaves it plain | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` a second press at once, on a request that answers no promise, runs it again | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` an attached button, pressed, waits as a made one does, its own text the label, then is plain again | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` an icon shows left of its label, and the label is still said | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` attach answers the button it was handed | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` before a press it is plain: enabled, its label alone | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` create answers a button of type button, appended to the container it is given | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` it adds busyButton with its create and its attach to window.spirit.element | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` it greys out: disabled while it waits | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` its title and class are put on it | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` once the answer has come it is enabled, with no icon and its label | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` pressed again while it waits, by a click and by a dispatched event: no request is sent twice | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` the element adds no sheet and no style of its own | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` the icon turns, by a keyframes rule of shell.css, the one sheet | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` the next press after the answer runs the request again | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` the node testicle provides is there with its DEBUG on | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` the page presses its buttons | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/busyButton/script.js` | 0.20 | `spirit/element/busyButton/test/script.js` the press runs the request once | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/changeMyDescription/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 06:07 UTC |
| ❌ | `spirit/element/changeMyLabel/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 06:08 UTC |
| ❌ | `spirit/element/chatPane/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 06:09 UTC |
| ❌ | `spirit/element/codeMirror.js` | 0.20 | `spirit/element/test/codeMirror.js` the element draws from that folder, with its sheet, its marks and its search keys | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/codeMirror.js` | 0.20 | `spirit/element/test/codeMirror.js` the page asked the library's new place only | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/codeMirror.js` | 0.20 | `spirit/element/test/codeMirror.js` the page starts with CodeMirror on it, from face.html's script tags | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/codeMirror.js` | 0.20 | `spirit/element/test/codeMirror.js` the provided node answers, with a Chrome page on it | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.20 | `spirit/element/cognitiveJobEditor/test/script.js` Save pressed with no job open saves nothing and says no job is open | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.20 | `spirit/element/cognitiveJobEditor/test/script.js` a changed prompt, saved, lands in the file, and the temperature stays | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.20 | `spirit/element/cognitiveJobEditor/test/script.js` a changed temperature, saved, lands in the file, and the prompt and maxTokens stay as they were | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.20 | `spirit/element/cognitiveJobEditor/test/script.js` a job with a prompt alone shows its two fields empty, and saves with a temperature added | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.20 | `spirit/element/cognitiveJobEditor/test/script.js` a scratch node with two planted jobs comes up and its face page opens in Chrome | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.20 | `spirit/element/cognitiveJobEditor/test/script.js` a temperature that is none (7), saved, is refused: the file is as it was, and the editor says so | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.20 | `spirit/element/cognitiveJobEditor/test/script.js` create(container, {}) answers an object with a destroy | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.20 | `spirit/element/cognitiveJobEditor/test/script.js` destroy leaves its container empty | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.20 | `spirit/element/cognitiveJobEditor/test/script.js` its temperature and its maxTokens show in their own fields, with the job's values, the fields enabled | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.20 | `spirit/element/cognitiveJobEditor/test/script.js` mounted with a job's path, its prompt shows in an editable CodeMirror | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.20 | `spirit/element/cognitiveJobEditor/test/script.js` mounted with no file, it shows the file picker, a search field, above its editor | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.20 | `spirit/element/cognitiveJobEditor/test/script.js` the picker lists no other file: not a notes.json, not a .md, not a json outside cognitive/job/ | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.20 | `spirit/element/cognitiveJobEditor/test/script.js` the picker lists the planted jobs, by their paths, and no folder | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.20 | `spirit/element/cognitiveJobEditor/test/script.js` what the editor saves holds the members of cognitiveJob only | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.20 | `spirit/element/cognitiveJobEditor/test/script.js` with no job open its temperature and maxTokens fields are disabled | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/cognitiveJobEditor/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 06:10 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` fixed to its one relay, it draws one rowForm, with its icon ❓ and its button Ask | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` fixed to its one relay: its Ask is the rowForm's button, the only one | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` fixed to its one relay: its span holds the relay dropdown, then the face name input, and nothing else | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` fixed to its one relay: its title, A face name on one relay, stands above the bubble | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` fixed to its one relay: the words Relay and Face name are gone from the bubble | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` fixed to its one relay: what this node holds on the relay stands below the bubble, not in it | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` it draws one rowForm, with its icon ❓ and its button Ask | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` its Ask is the rowForm's button, the only one | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` its span holds the relay dropdown, then the face name input, and nothing else | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` its title, A face name on one relay, stands above the bubble | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` offers says a seated faceable relay can be offered | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` offers says a seated relay that is not faceable cannot be offered | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` pressed with a face name, Ask stays busy while the relay is asked: disabled, with its turning mark | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` pressed with no face name, it says so on a line below the bubble, not in it | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` the dropdown holds its one relay, fixed | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` the dropdown offers the relays this node is seated on and faceable, to pick, and not Delta, seated and not faceable | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` the node testicle provides is there with its DEBUG on | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` the page lays out its forms | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` the words Relay and Face name are gone from the bubble | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` what this node holds on the relay stands below the bubble, not in it | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/faceForm/script.js` | 0.20 | `spirit/element/faceForm/test/script.js` with no relay this node is seated on and faceable, it draws nothing: Alpha faceable with no seat, Delta seated and not faceable | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/icon/script.js` | 0.20 | `spirit/element/icon/test/script.js` 800 icons of 800 glyphs it had not seen are drawn in under 300 ms, so a list of them never stalls its page | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/icon/script.js` | 0.20 | `spirit/element/icon/test/script.js` a glyph that fits its square is drawn as it is | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/icon/script.js` | 0.20 | `spirit/element/icon/test/script.js` a glyph wider than its square is drawn smaller, inside the square, and still says the glyph | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/icon/script.js` | 0.20 | `spirit/element/icon/test/script.js` create answers an element, appended to the container it is given | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/icon/script.js` | 0.20 | `spirit/element/icon/test/script.js` in 10 pixel type it is a square of 10, the size it inherits | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/icon/script.js` | 0.20 | `spirit/element/icon/test/script.js` in 20 pixel type with no size given, it is a square of 20 | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/icon/script.js` | 0.20 | `spirit/element/icon/test/script.js` in a row of 5 pixels beside a long label it never shrinks, and stays 20 | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/icon/script.js` | 0.20 | `spirit/element/icon/test/script.js` it adds icon, with a create taking a container and options, to window.spirit.element | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/icon/script.js` | 0.20 | `spirit/element/icon/test/script.js` it carries a class of its own | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/icon/script.js` | 0.20 | `spirit/element/icon/test/script.js` it follows its container's colour like a text character | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/icon/script.js` | 0.20 | `spirit/element/icon/test/script.js` it shows the glyph it is given, as it is | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/icon/script.js` | 0.20 | `spirit/element/icon/test/script.js` its glyphs are measured unseen: nothing of the measuring is put in the page | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/icon/script.js` | 0.20 | `spirit/element/icon/test/script.js` the glyph's middle is the square's middle, within a tenth of its side | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/icon/script.js` | 0.20 | `spirit/element/icon/test/script.js` the node testicle provides is there with its DEBUG on | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/icon/script.js` | 0.20 | `spirit/element/icon/test/script.js` the page sizes its icons | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/icon/script.js` | 0.20 | `spirit/element/icon/test/script.js` the square keeps what it holds inside | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/icon/script.js` | 0.20 | `spirit/element/icon/test/script.js` with size 0.5 it is a square of 10 | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/icon/script.js` | 0.20 | `spirit/element/icon/test/script.js` with size 2 it is a square of 40 | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.20 | `spirit/element/introSpector/test/script.js` a Chrome page opens | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.20 | `spirit/element/introSpector/test/script.js` a scratch node comes up for this suite | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.20 | `spirit/element/introSpector/test/script.js` call asks spirit.job.search of self and shows its reply, the jobs' items | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.20 | `spirit/element/introSpector/test/script.js` destroy empties its container | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.20 | `spirit/element/introSpector/test/script.js` it loads through requireScript and mounts with the create of spirit.element.introSpector, handed a container | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.20 | `spirit/element/introSpector/test/script.js` once a branch is chosen, the form says choose a verb | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.20 | `spirit/element/introSpector/test/script.js` once spirit.job.search is chosen, the form shows a call button | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.20 | `spirit/element/introSpector/test/script.js` self's branches are this node's, spirit.job among them | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.20 | `spirit/element/introSpector/test/script.js` the branch and verb selector stands on the line | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.20 | `spirit/element/introSpector/test/script.js` the form says choose a branch | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.20 | `spirit/element/introSpector/test/script.js` the form shows a field for spirit.job.search's key q | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.20 | `spirit/element/introSpector/test/script.js` the page threw nothing | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.20 | `spirit/element/introSpector/test/script.js` the party is self (this node) until a pick | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.20 | `spirit/element/introSpector/test/script.js` the reply is a CodeMirror view | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.20 | `spirit/element/introSpector/test/script.js` the reply is written out as JSON indented by two spaces | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.20 | `spirit/element/introSpector/test/script.js` the reply says the JSON field is not JSON, and nothing is called | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/introSpector/script.js` | 0.20 | `spirit/element/introSpector/test/script.js` this node has a verb with a JSON field | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` fixed to its one relay, it draws one rowForm, with the icon ✏️ and the button Change | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` fixed to its one relay, its Change is the rowForm's button and the only one | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` fixed to its one relay, its span holds the relay dropdown, then the email input, and nothing else | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` fixed to its one relay, its title Change email address stands above the bubble | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` fixed to its one relay, the words Relay and Your email are gone from the bubble | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` it loads the rowForm itself | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` pressed with an email, its button stays busy while the relay is asked: disabled, with its turning mark | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` pressed with no email, it says why on a line below the bubble, not in it | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` the node testicle provides is there with its DEBUG on | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` the page lays out its forms | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` the page mounts the form on a relay that sends mail and on one that does not | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` when fixed, the dropdown holds its one relay and cannot be changed | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` with a seat it draws one rowForm, with the icon ✏️ and the button Change | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` with a seat, its Change is the rowForm's button and the only one | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` with a seat, its span holds the relay dropdown, then the email input, and nothing else | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` with a seat, its title Change email address stands above the bubble | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` with a seat, the words Relay and Your email are gone from the bubble | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` with no seat it draws one rowForm, with the icon ➕ and the button Join | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` with no seat, its Join is the rowForm's button and the only one | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` with no seat, its span holds the relay dropdown, then the email input, and nothing else | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` with no seat, its title Join a relay stands above the bubble | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/joinForm/script.js` | 0.20 | `spirit/element/joinForm/test/script.js` with no seat, the words Relay and Your email are gone from the bubble | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/mdViewer/script.js` | 0.20 | `spirit/element/mdViewer/test/script.js` a code block is coloured by the CodeMirror mode of its language | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/mdViewer/script.js` | 0.20 | `spirit/element/mdViewer/test/script.js` a heading, a list, a table, a quote, a link and a code block are drawn as such | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/mdViewer/script.js` | 0.20 | `spirit/element/mdViewer/test/script.js` a scratch node comes up and its face page, which loads markdown-it, opens in Chrome | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/mdViewer/script.js` | 0.20 | `spirit/element/mdViewer/test/script.js` destroy empties its container | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/mdViewer/script.js` | 0.20 | `spirit/element/mdViewer/test/script.js` it loads through spirit.requireScript and create answers an object with setText and destroy | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/mdViewer/script.js` | 0.20 | `spirit/element/mdViewer/test/script.js` raw html in the text is shown as text and never run: no tag of it is made, no script runs | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/mdViewer/script.js` | 0.20 | `spirit/element/mdViewer/test/script.js` setText replaces what is shown | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/job/memory/script.js` | 0.20 | `spirit/element/monitor/job/memory/test/script.js` a scratch node comes up with a Chrome page on its face | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/job/memory/script.js` | 0.20 | `spirit/element/monitor/job/memory/test/script.js` destroyed, it leaves its container empty, and a change of the row draws nothing | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/job/memory/script.js` | 0.20 | `spirit/element/monitor/job/memory/test/script.js` it loads through spirit.requireScript, at spirit.element.monitor.job.memory, with a create | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/job/memory/script.js` | 0.20 | `spirit/element/monitor/job/memory/test/script.js` it requires the jobs branch's interface and the value tile itself | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/job/script.js` | 0.20 | `spirit/element/monitor/job/test/script.js` a scratch node comes up with a Chrome page on its face | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/monitor/job/script.js` | 0.20 | `spirit/element/monitor/job/test/script.js` destroyed, it leaves its container empty, and a later change of the spirit job draws nothing | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/monitor/job/script.js` | 0.20 | `spirit/element/monitor/job/test/script.js` it loads through spirit.requireScript, at spirit.element.monitor.job, with a create, the six tiles beside it | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/monitor/job/uptime/script.js` | 0.20 | `spirit/element/monitor/job/uptime/test/script.js` a scratch node comes up with a Chrome page on its face | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/job/uptime/script.js` | 0.20 | `spirit/element/monitor/job/uptime/test/script.js` destroyed, it leaves its container empty, and a change of the row draws nothing | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/job/uptime/script.js` | 0.20 | `spirit/element/monitor/job/uptime/test/script.js` it loads through spirit.requireScript, at spirit.element.monitor.job.uptime, with a create | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/job/uptime/script.js` | 0.20 | `spirit/element/monitor/job/uptime/test/script.js` it requires the jobs branch's interface and the value tile itself | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/job/uptime/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 06:11 UTC |
| ❌ | `spirit/element/monitor/task/script.js` | 0.20 | `spirit/element/monitor/task/test/script.js` a scratch node comes up with three apps planted, and Chrome opens its face page | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/task/script.js` | 0.20 | `spirit/element/monitor/task/test/script.js` destroyed, it leaves its container empty | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/task/script.js` | 0.20 | `spirit/element/monitor/task/test/script.js` it loads through spirit.requireScript | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/task/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 06:12 UTC |
| ❌ | `spirit/element/monitor/value/script.js` | 0.20 | `spirit/element/monitor/value/test/script.js` a scratch node comes up with a Chrome page on its face | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/value/script.js` | 0.20 | `spirit/element/monitor/value/test/script.js` destroyed, it leaves its container empty, and a later set draws nothing | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/value/script.js` | 0.20 | `spirit/element/monitor/value/test/script.js` handed a mode it does not know yet, it is shown as a tile | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/value/script.js` | 0.20 | `spirit/element/monitor/value/test/script.js` handed no value, it shows a dash | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/monitor/value/script.js` | 0.20 | `spirit/element/monitor/value/test/script.js` it loads through spirit.requireScript, at spirit.element.monitor.value, with a create | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/nodeInfo/script.js` | 0.20 | `spirit/element/nodeInfo/test/script.js` Chrome is on this machine | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/nodeInfo/script.js` | 0.20 | `spirit/element/nodeInfo/test/script.js` Info opens from its tile, showing its name field and its rotate button | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/nodeInfo/script.js` | 0.20 | `spirit/element/nodeInfo/test/script.js` a Chrome page opens | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/nodeInfo/script.js` | 0.20 | `spirit/element/nodeInfo/test/script.js` after the ✕, Info's bar is the one in view again | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/nodeInfo/script.js` | 0.20 | `spirit/element/nodeInfo/test/script.js` in the layer, one press arms the button, which then says Rotate the key: press again | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/nodeInfo/script.js` | 0.20 | `spirit/element/nodeInfo/test/script.js` in the layer, one press rotates nothing | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/nodeInfo/script.js` | 0.20 | `spirit/element/nodeInfo/test/script.js` like fstat, one layer of panel.js lies over all of Info, with one bar in view, its own | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/nodeInfo/script.js` | 0.20 | `spirit/element/nodeInfo/test/script.js` the face page has its spirit | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/nodeInfo/script.js` | 0.20 | `spirit/element/nodeInfo/test/script.js` the layer shows its button Rotate the key | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/nodeInfo/script.js` | 0.20 | `spirit/element/nodeInfo/test/script.js` the layer's ✕ shows Info again, with the dialog out of view | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/nodeInfo/script.js` | 0.20 | `spirit/element/nodeInfo/test/script.js` the node answers its card | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/nodeInfo/script.js` | 0.20 | `spirit/element/nodeInfo/test/script.js` the node's card is as it was | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/nodeInfo/script.js` | 0.20 | `spirit/element/nodeInfo/test/script.js` the page's spirit.rotateCipher is replaced by a recorder that refuses | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/nodeInfo/script.js` | 0.20 | `spirit/element/nodeInfo/test/script.js` the provided node answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/nodeInfo/script.js` | 0.20 | `spirit/element/nodeInfo/test/script.js` the rotate button opens the dialog, and its explanation shows | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/nodeInfo/script.js` | 0.20 | `spirit/element/nodeInfo/test/script.js` the shell draws its tiles | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/nodeInfo/script.js` | 0.20 | `spirit/element/nodeInfo/test/script.js` with the dialog over Info, Info's fields are out of view | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/oneShotJobElement/script.js` | 0.20 | `spirit/element/oneShotJobElement/test/script.js` a scratch node comes up with a one-shot job app and a type with a face planted, and Chrome opens its face page | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/element/oneShotJobElement/script.js` | 0.20 | `spirit/element/oneShotJobElement/test/script.js` destroyed, it leaves its container empty | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/element/oneShotJobElement/script.js` | 0.20 | `spirit/element/oneShotJobElement/test/script.js` it loads through spirit.requireScript and hands out create | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` Chrome is here | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` Contacts lists both people | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` Contacts opens and lists the contact | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` Contacts opens and lists the relay | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` Files opens | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` Files opens over the tiles under one bar, with its icon, its label and ✕ | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` Files reopened in the same session shows what was there, with its words kept | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` Files' ✕ goes one more, to the tiles | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` a Chrome page opens | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` a file opens over Files, in the same pane | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` a person is in the book | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` a second person is in the book | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` after a reload Files opens with no words | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` after the shell boots again none of the Agent is loaded | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` app.active switches the Agent off | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` no uncaught error is thrown on the page outside the Agent, up to the Agent being switched off | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` opening the contact's details pushes no page on the navigation | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` opening the relay's details pushes no page on the navigation | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` reopening the file shows what was there: the same layer, not a new one | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the Agent's detail opens under one bar | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the Agent's layer stays on the page, loaded | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the Agent's open layer leaves the view | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the Agent's tile is gone, so it cannot be reopened | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the Agent's tile opens the Agent | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the Agent's ✕ hides the detail, which stays on the page, out of view | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the Agent, made active, has its tile | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the Files tile opens Files again | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the closed layer is still on the page, out of view | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the contact's details open over Contacts under one bar of their own | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the face shell has its spirit | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the file opens over all of Files, its title bar too: one bar is in view, with an icon, ending in notes.txt | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the file's ✕ goes one step back, to Files | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the file's ✕ shows Files again, under its one bar | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the first person's details open | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the first person's panel is kept, not drawn over | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the first person's panel shows their data, Public Handle zzPerson and Unblock | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the list is out of view under the contact's details | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the list is out of view under the relay's details | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the list of Files is out of view under the file | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the node knows a contact | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the node knows a relay | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the pane lists the Agent | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the provided node answers, with a notes file planted in its tree | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the relay's details open over Contacts under one bar of their own | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the second person's details are a new panel of their own, with the first's out of view | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the second person's panel shows their own data, Public Handle zzPersonTwo and Unblock | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the tiles are out of view under Files | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the tiles show Files | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the ✕ of the contact's details shows Contacts again, one step back | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` the ✕ of the relay's details shows Contacts again, one step back | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` when the Agent is pressed again, the same detail shows | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/panel/script.js` | 0.20 | `spirit/element/panel/test/script.js` when the first person is pressed again, their own panel shows as it was left, with their data | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/probabilitySlider/script.js` | 0.20 | `spirit/element/probabilitySlider/test/script.js` a scratch node comes up, and a Chrome opens its page with the slider loaded | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/probabilitySlider/script.js` | 0.20 | `spirit/element/probabilitySlider/test/script.js` it is a slider: one range input, from 0 to 1, wider than it is tall | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/probabilitySlider/script.js` | 0.20 | `spirit/element/probabilitySlider/test/script.js` it shows its number beside it, on the same line as the slider | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/probabilitySlider/script.js` | 0.20 | `spirit/element/probabilitySlider/test/script.js` its steps let it stand exactly on 0 and exactly on 1 | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/probabilitySlider/script.js` | 0.20 | `spirit/element/probabilitySlider/test/script.js` moved to the left end it is exactly 0 and says never; moved off it, it says the number | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/probabilitySlider/script.js` | 0.20 | `spirit/element/probabilitySlider/test/script.js` moved to the right end it is exactly 1 and says always | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/probabilitySlider/script.js` | 0.20 | `spirit/element/probabilitySlider/test/script.js` the number between the ends is the number, whether or not strings are given | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/probabilitySlider/script.js` | 0.20 | `spirit/element/probabilitySlider/test/script.js` with no strings given, the left end shows 0 and the right end shows 1 | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/probabilitySlider/script.js` | 0.20 | `spirit/element/probabilitySlider/test/script.js` with only a string for 0 given, the right end still shows 1 | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/probabilitySlider/script.js` | 0.20 | `spirit/element/probabilitySlider/test/script.js` with strings given, the left end shows the first in place of 0, and the right end the second in place of 1 | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/rotateKey/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 06:14 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` a hidden form takes its 1em with it, so the next one stands 1em below what is above | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` create answers its root, span and button, the root drawn into the container it is given | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` four elements too wide for one row go onto more rows, the bubble growing | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` in a container 260px wide it spans the container edge to edge | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` in a container 600px wide it spans the container edge to edge | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` in a field row the text input takes the spare space between its words and the button | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` in one row, its first element is the icon element showing the glyph it was given | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` in one row, its last element is a button with the words it was given | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` in one row, the button stands at the bottom right inside the bubble | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` in one row, the icon stands at the top left inside the bubble | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` it adds rowForm.create, taking a container, an icon and a button, to window.spirit.element | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` its background is transparent | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` its border is rounded, a bubble | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` its border, all round, is the colour of its type-face | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` its bubble and the search bubble of probabilitySearch carry one class, shell.css drawing it | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` its root carries 1em above it, its own margin | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` its span stands between the icon and the button | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` nothing stands past the bubble or the container | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` probabilitySearch keeps no copy of the bubble's style of its own | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` the node testicle provides is there with its DEBUG on | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` the page lays out its forms | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` two forms one under the other stand 1em apart | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` with no press given, a press of its button sends nothing and leaves the form as it was once the button settles | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` with room, the icon, its elements and the button stand on one row | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` wrapped, its first element is the icon element showing the glyph it was given | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` wrapped, its last element is a button with the words it was given | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` wrapped, the button stands at the bottom right inside the bubble | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/rowForm/script.js` | 0.20 | `spirit/element/rowForm/test/script.js` wrapped, the icon stands at the top left inside the bubble | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` Change writes label to spirit/state/app/hearing/node.json | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` Chat, an app with a server, opens with the shared search dropdown in its title bar | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` Starter, an app with no server, opens with no dropdown in its title bar | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` a Chrome page opens | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` a change on the disk paints on the page, no reload | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` a changed icon reaches the bar, by the stream | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` a launched app's title bar is the same rowForm as the title bar of all panels | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` a new app with element/script.js, switched on, shows its tile | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` a pick in the pane opens the detail panel | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` a press back turns it on | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` a press sets value and row, and says change | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` a press shows that app's detail | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` a press turns the third form to 🔴, the words Activate Hearing face, and 🟢, and writes active false to node.json | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` a press writes active true to spirit/state/app/hearing/node.json | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` a remote row landing in spirit.client['spirit.app.chat'].remote is what the field then names | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` a search seated over it does not lose active | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` a switch the node refuses says why in the title bar | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` a tile opens its app inside, through its main element, spirit/app/monitor/element/script.js | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` an app made active appears as a tile without a search being asked | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` an app made inactive leaves | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` before any pick the dropdown's field names the server remote answers as current | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` chat's published remote row reaches the remote of the chat branch's reads, naming the same current | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` destroy empties its container | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` each row ends in its one button, which says Activate | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` every app, planted and the tree's, is made active | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` it covers the whole container, and the list is out of sight | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` it lands in spirit/state/app/hearing/node.json | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` it loads through spirit.requireScript and mounts as a pane | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` its close icon brings the tiles back | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` its element/script.js put back brings its tile back | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` its last element is the x | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` its row can be pressed | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` its tile leaves the moment its element/script.js goes | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` its x brings the list back | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` mounted as tiles from the start, it shows the same tiles | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` no row says Allow or Don't allow as shell | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` on the app app's own tiles, the app with a face shows its tile | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` on the app app's own tiles, zzcgionly, a cgi app with no face, shows no tile | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` on the app app's own tiles, zzserveronly, a server app with no face, shows no tile | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` on the tiles from the start, the app with a face shows its tile | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` on the tiles from the start, zzcgionly, a cgi app with no face, shows no tile | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` on the tiles from the start, zzserveronly, a server app with no face, shows no tile | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` on the tiles reached by the toggle, the app with a face shows its tile | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` on the tiles reached by the toggle, zzcgionly, a cgi app with no face, shows no tile | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` on the tiles reached by the toggle, zzserveronly, a server app with no face, shows no tile | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` opening the app asks its server no remote | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` picking a row of the dropdown sends remote with that row's id | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` pressing the dropdown asks chat's server remote once, with no argument | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` spirit.app.appTiles is gone from the page | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the app itself does not open | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the app list holds Contacts and no row of the shell | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the button follows and says Deactivate | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the changed icon is not written to its manifest.json | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the changed label is not written to its manifest.json | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the face page opens | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the face page reloads and the app selector loads | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the first form shows the pencil, the word Icon and a Change button | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the list shows its icon | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the list shows starter's label | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the new app's tile opens it inside, through its element/script.js | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the open detail paints the change as well | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the page loads spirit/element/script.js, the one shell | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the pane is mounted with a toggle, and the toggle is pressed | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the pane lists both test apps, neither of them active | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the panel shows the title bar and three forms | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the provided node answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the provided node comes up again with an app of the test's own, and Chrome opens its face page for the selector | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the provided node has Chat and Testicle switched on, and Chrome opens its face page | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the row shows icon and label and nothing else | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the second form shows the pencil, the word Label, the box holding the label and a Change button | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the selector shows the app's icon | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the shell wraps the app search: the app search is on the page, with Contacts listed | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the stream brings active to the row without a search being asked | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the stream brings the new label to the row | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the test's apps are planted | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the title bar and the rows of the panel say the new label | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the title bar shows the app's icon and label | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` the toggle shows tiles, a tile for the active Hearing and none for Starter | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` typed words sharing no letter with its label rank it at the lowest place, 0%: the shared list cuts no row | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` with Hearing active and mounting a face only, the third form shows 🟢, the words Deactivate Hearing face, and 🔴 | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` with a face and a server the panel has no Allow row | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` with a face and a server, the row says Deactivate Hearing face and server | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` with a server alone, the row says Deactivate Hearing server | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` with its face still gone, its tile does not come back | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` with no face the panel has no Allow row | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` zzcgionly is an active row, a cgi app switched on like any other | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` zzmounted is an active row | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/script.js` | 0.20 | `spirit/element/test/script.js` zzserveronly is an active row | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/app/changeAppIcon/script.js` | 0.20 | `spirit/element/search/app/changeAppIcon/test/script.js` Change writes the picked glyph, and the app's row says it | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppIcon/script.js` | 0.20 | `spirit/element/search/app/changeAppIcon/test/script.js` a scratch node comes up with a Chrome on its face page | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppIcon/script.js` | 0.20 | `spirit/element/search/app/changeAppIcon/test/script.js` create, given a host and an app's key, answers an object with a destroy | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppIcon/script.js` | 0.20 | `spirit/element/search/app/changeAppIcon/test/script.js` destroy empties its host | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppIcon/script.js` | 0.20 | `spirit/element/search/app/changeAppIcon/test/script.js` it draws a rowForm showing the app's icon, 🤖 | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppIcon/script.js` | 0.20 | `spirit/element/search/app/changeAppIcon/test/script.js` it loads through spirit.requireScript and is spirit.element.search.app.changeAppIcon | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppIcon/script.js` | 0.20 | `spirit/element/search/app/changeAppIcon/test/script.js` it shows the new icon | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppIcon/script.js` | 0.20 | `spirit/element/search/app/changeAppIcon/test/script.js` pressed with a glyph picked, Change stays busy while the node is asked: disabled, with its turning mark | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppIcon/script.js` | 0.20 | `spirit/element/search/app/changeAppIcon/test/script.js` the app's icon stays 🤖 | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppIcon/script.js` | 0.20 | `spirit/element/search/app/changeAppIcon/test/script.js` the dropdown opens on the icon set | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppIcon/script.js` | 0.20 | `spirit/element/search/app/changeAppIcon/test/script.js` the rowForm has ✏️, the word Icon, the icon dropdown and a Change button | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppLabel/script.js` | 0.20 | `spirit/element/search/app/changeAppLabel/test/script.js` Change writes the new label, and the app's row says it | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppLabel/script.js` | 0.20 | `spirit/element/search/app/changeAppLabel/test/script.js` a scratch node comes up, with a Chrome on its face page | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppLabel/script.js` | 0.20 | `spirit/element/search/app/changeAppLabel/test/script.js` create, given a host and an app's key, answers an object with destroy | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppLabel/script.js` | 0.20 | `spirit/element/search/app/changeAppLabel/test/script.js` destroy empties its host | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppLabel/script.js` | 0.20 | `spirit/element/search/app/changeAppLabel/test/script.js` it draws one row form, whose box holds the app's label, Agent | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppLabel/script.js` | 0.20 | `spirit/element/search/app/changeAppLabel/test/script.js` it loads through spirit.requireScript and is spirit.element.search.app.changeAppLabel | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppLabel/script.js` | 0.20 | `spirit/element/search/app/changeAppLabel/test/script.js` its box follows the row | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppLabel/script.js` | 0.20 | `spirit/element/search/app/changeAppLabel/test/script.js` pressed, Change stays busy while the node is asked: disabled, with its turning mark | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/changeAppLabel/script.js` | 0.20 | `spirit/element/search/app/changeAppLabel/test/script.js` the row form shows ✏️, the word Label, and a Change button | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.20 | `spirit/element/search/app/detail/test/script.js` a scratch node comes up, and Chrome opens its face page | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.20 | `spirit/element/search/app/detail/test/script.js` destroy empties its host | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.20 | `spirit/element/search/app/detail/test/script.js` in the panel, a cgi app with a verb run shows its task row: its label and a Run button | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.20 | `spirit/element/search/app/detail/test/script.js` in the panel, an app that is no cgi app shows no Run button | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.20 | `spirit/element/search/app/detail/test/script.js` it loads through spirit.requireScript | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.20 | `spirit/element/search/app/detail/test/script.js` once the node answers, the button is a plain button again | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.20 | `spirit/element/search/app/detail/test/script.js` pressed, the Run button stays busy while the node is asked: disabled, with its turning mark | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.20 | `spirit/element/search/app/detail/test/script.js` spirit.element.search.app.detail.create, given a host and a row, makes a detail | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.20 | `spirit/element/search/app/detail/test/script.js` the detail shows the icon | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.20 | `spirit/element/search/app/detail/test/script.js` the detail shows the label | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/detail/script.js` | 0.20 | `spirit/element/search/app/detail/test/script.js` the press started the app on the node: its job, spirit.app.zzrun, running its script | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/list/script.js` | 0.20 | `spirit/element/search/app/list/test/script.js` a press on a row hands the row and its key to pick | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/list/script.js` | 0.20 | `spirit/element/search/app/list/test/script.js` a scratch node comes up, with Chrome on its face page | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/list/script.js` | 0.20 | `spirit/element/search/app/list/test/script.js` as a dropdown each row shows the icon and the label only | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/list/script.js` | 0.20 | `spirit/element/search/app/list/test/script.js` as a dropdown it lists apps of the tree | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/list/script.js` | 0.20 | `spirit/element/search/app/list/test/script.js` as a pane each row has the icon, the label, and the active cell at its end | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/list/script.js` | 0.20 | `spirit/element/search/app/list/test/script.js` as a pane it lists the apps of the tree that belong to no other app: those with more than one name after spirit.app are left out | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/list/script.js` | 0.20 | `spirit/element/search/app/list/test/script.js` as tiles it shows only the active apps with a face, element/script.js | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/list/script.js` | 0.20 | `spirit/element/search/app/list/test/script.js` create, given a host and options, answers an object holding list, refresh and destroy | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/list/script.js` | 0.20 | `spirit/element/search/app/list/test/script.js` destroy leaves its host empty | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/list/script.js` | 0.20 | `spirit/element/search/app/list/test/script.js` it asks app.search with a search string and nothing more | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/list/script.js` | 0.20 | `spirit/element/search/app/list/test/script.js` it loads through spirit.requireScript and is spirit.element.search.app.list | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/list/script.js` | 0.20 | `spirit/element/search/app/list/test/script.js` pressing "jobs of apps" lists every app of the tree, owned ones too; pressing it again takes them out | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/list/script.js` | 0.20 | `spirit/element/search/app/list/test/script.js` refresh asks app.search again | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/list/script.js` | 0.20 | `spirit/element/search/app/list/test/script.js` the pane has a toggle, "jobs of apps", off at the start | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/list/script.js` | 0.20 | `spirit/element/search/app/list/test/script.js` the server filter is hidden by default, and shown by servers: true; the jobs of apps toggle stands in both | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/row/script.js` | 0.20 | `spirit/element/search/app/row/test/script.js` a new label paints on the row | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/row/script.js` | 0.20 | `spirit/element/search/app/row/test/script.js` a scratch node comes up with a Chrome on its face page | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/row/script.js` | 0.20 | `spirit/element/search/app/row/test/script.js` it loads through spirit.requireScript | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/row/script.js` | 0.20 | `spirit/element/search/app/row/test/script.js` it shows icon and label and nothing else | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/row/script.js` | 0.20 | `spirit/element/search/app/row/test/script.js` its create makes a row element from the row it is given | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/row/script.js` | 0.20 | `spirit/element/search/app/row/test/script.js` the row shows the icon | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/row/script.js` | 0.20 | `spirit/element/search/app/row/test/script.js` the row shows the label | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.20 | `spirit/element/search/app/rowFormAppActive/test/script.js` Contacts' row says neither Activate nor Deactivate | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.20 | `spirit/element/search/app/rowFormAppActive/test/script.js` a scratch node comes up, and Chrome opens its face page | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.20 | `spirit/element/search/app/rowFormAppActive/test/script.js` create, handed a host and a key, answers an object with destroy | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.20 | `spirit/element/search/app/rowFormAppActive/test/script.js` for Contacts, intrinsic, it shows nothing and takes no space, though the Agent's, made after it, is drawn | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.20 | `spirit/element/search/app/rowFormAppActive/test/script.js` for a new app with a face and a server, off, it says Activate, its manifest's label, face and server | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.20 | `spirit/element/search/app/rowFormAppActive/test/script.js` for the Agent, off, it says Activate and the app's label | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.20 | `spirit/element/search/app/rowFormAppActive/test/script.js` it loads through spirit.requireScript and is placed on the spirit object at its path, spirit.element.search.app.rowFormAppActive | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.20 | `spirit/element/search/app/rowFormAppActive/test/script.js` once the Agent is active it says Deactivate | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.20 | `spirit/element/search/app/rowFormAppActive/test/script.js` pressed again, the Agent is no longer active | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.20 | `spirit/element/search/app/rowFormAppActive/test/script.js` pressed, its button stays busy while the node is asked: disabled, with its turning mark | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.20 | `spirit/element/search/app/rowFormAppActive/test/script.js` pressed, the Agent is active | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.20 | `spirit/element/search/app/rowFormAppActive/test/script.js` the Agent's row has its Activate or Deactivate, with a button | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.20 | `spirit/element/search/app/rowFormAppActive/test/script.js` the Agent's row switches through rowFormAppActive, a rowForm, not the old installer | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.20 | `spirit/element/search/app/rowFormAppActive/test/script.js` the appSelector's pane is made | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormAppActive/script.js` | 0.20 | `spirit/element/search/app/rowFormAppActive/test/script.js` the pane lists Contacts and the Agent | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormToggle/script.js` | 0.20 | `spirit/element/search/app/rowFormToggle/test/script.js` a press on the button calls press once | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormToggle/script.js` | 0.20 | `spirit/element/search/app/rowFormToggle/test/script.js` a press on the redrawn button calls press again | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormToggle/script.js` | 0.20 | `spirit/element/search/app/rowFormToggle/test/script.js` a press whose answer has not come leaves its button busy: disabled, with its turning mark | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormToggle/script.js` | 0.20 | `spirit/element/search/app/rowFormToggle/test/script.js` a scratch node comes up with a Chrome on its face page | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormToggle/script.js` | 0.20 | `spirit/element/search/app/rowFormToggle/test/script.js` after the press the toggle still shows off, because the click is no state | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormToggle/script.js` | 0.20 | `spirit/element/search/app/rowFormToggle/test/script.js` create, handed a host with on, words and press, answers a toggle with root, set and destroy | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormToggle/script.js` | 0.20 | `spirit/element/search/app/rowFormToggle/test/script.js` destroy empties its host | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormToggle/script.js` | 0.20 | `spirit/element/search/app/rowFormToggle/test/script.js` once that answer comes, the button is plain again | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormToggle/script.js` | 0.20 | `spirit/element/search/app/rowFormToggle/test/script.js` rowFormToggle loads through spirit.requireScript and is spirit.element.search.app.rowFormToggle | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormToggle/script.js` | 0.20 | `spirit/element/search/app/rowFormToggle/test/script.js` set with true and new words makes the toggle show 🟢, its button 🔴, and the new words | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormToggle/script.js` | 0.20 | `spirit/element/search/app/rowFormToggle/test/script.js` the redrawn toggle is still one rowForm | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormToggle/script.js` | 0.20 | `spirit/element/search/app/rowFormToggle/test/script.js` the toggle draws one rowForm with the words it was handed | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/rowFormToggle/script.js` | 0.20 | `spirit/element/search/app/rowFormToggle/test/script.js` when off, the toggle shows 🔴 and its button shows 🟢 | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.20 | `spirit/element/search/app/test/script.js` a press hands the row to pick | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.20 | `spirit/element/search/app/test/script.js` a scratch node comes up with Chrome on its face page | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.20 | `spirit/element/search/app/test/script.js` destroy empties its host | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.20 | `spirit/element/search/app/test/script.js` it asks app.search with a search string and nothing more | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.20 | `spirit/element/search/app/test/script.js` it draws what app.search finds | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.20 | `spirit/element/search/app/test/script.js` it loads through spirit.requireScript | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.20 | `spirit/element/search/app/test/script.js` its create makes a list in the host it is given | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.20 | `spirit/element/search/app/test/script.js` its filter can be pressed | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.20 | `spirit/element/search/app/test/script.js` its row can be pressed | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.20 | `spirit/element/search/app/test/script.js` once switched off, the app leaves the filtered list | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.20 | `spirit/element/search/app/test/script.js` refresh asks again | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.20 | `spirit/element/search/app/test/script.js` the app that runs on the node is switched on | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.20 | `spirit/element/search/app/test/script.js` the list without the filter still draws every app | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.20 | `spirit/element/search/app/test/script.js` with the filter pressed again, every app is back | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.20 | `spirit/element/search/app/test/script.js` with the filter pressed, it draws the active apps that run on the node, and no other app | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.20 | `spirit/element/search/app/test/script.js` with the servers option set to true it shows the servers filter beside the jobs of apps one | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/script.js` | 0.20 | `spirit/element/search/app/test/script.js` without the servers option it shows the jobs of apps filter only | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` a Chrome page opens the face shell, and it has its spirit | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` every row of the detail carries its own 1em above it | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` for Contacts, which has no server, the DEBUG row shows nothing and takes no space | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` for Zz Debug with its server switched off, the DEBUG row shows nothing | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` for a new app server, activated and running, the row says turn on DEBUG with its manifest's label | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` no uncaught error was thrown on the page during the whole suite | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` once its app is activated again, the server answers | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` once its app is activated, the server answers | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` once the button is pressed, the server's DEBUG verb says true | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` serverDEBUG.js loads through spirit.requireScript and puts its create on spirit.element.search.app.serverDEBUG | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` the DEBUG row comes right after the Deactivate row | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` the detail loads changeAppIcon.js and changeAppLabel.js | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` the detail of Zz Debug is made | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` the gap between two rows of the detail is that 1em, not more | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` the job's data keeps debug false past the server's next call | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` the page opens again | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` the provided node comes up with the two apps planted | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` the row has one button to press | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` the row then says turn off DEBUG Zz Debug | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` the server comes back with DEBUG on, as kept | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` the server starts with DEBUG on after the node restarts too | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` the server, killed, comes back | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` with DEBUG switched off elsewhere, the page follows with no reload and says turn on DEBUG again | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` with DEBUG switched off, node.json says debug false | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` with DEBUG switched off, the server's job data says debug false | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` with DEBUG switched on, node.json says debug true | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` with DEBUG switched on, the server's job data says debug true | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/element/search/app/serverDEBUG/test/script.js` with the server running and DEBUG off, the row says turn on DEBUG Zz Debug | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/app/serverDEBUG/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 06:15 UTC |
| ❌ | `spirit/element/search/app/tile/script.js` | 0.20 | `spirit/element/search/app/tile/test/script.js` a press on the tile is handed to press, with the app's row and key | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/app/tile/script.js` | 0.20 | `spirit/element/search/app/tile/test/script.js` a scratch node comes up with a Chrome on its face page | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/app/tile/script.js` | 0.20 | `spirit/element/search/app/tile/test/script.js` it loads through spirit.requireScript | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/app/tile/script.js` | 0.20 | `spirit/element/search/app/tile/test/script.js` its create answers one node for the app it is handed, keyed by the app | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/app/tile/script.js` | 0.20 | `spirit/element/search/app/tile/test/script.js` the tile shows the app's icon above its label, a bar for the relevance between them | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` On a relay this node owns, 😏 goes on | Tuesday, December 15, 2026, 07:09 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` Once the join code is given, the relay's row says it is claimed | Thursday, December 17, 2026, 19:28 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` Once the owned relay's report has come, its row says it is owned | Tuesday, December 15, 2026, 07:09 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` Once this node has joined the relay, 😏 goes on | Tuesday, December 15, 2026, 07:09 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` The relay's row carries status 200 while the stream is held | Thursday, December 17, 2026, 19:28 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` With both relays faceable, the face form offers both | Tuesday, December 15, 2026, 07:09 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` With one relay faceable, the face form comes with no reload and offers that relay alone | Tuesday, December 15, 2026, 07:09 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` With 😏 taken off one, that relay is gone from the dropdown and the other stays | Tuesday, December 15, 2026, 07:09 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` services are on the row, from the relay's card | Thursday, December 17, 2026, 19:28 UTC |
| ❌ | `spirit/element/search/contact/detail/script.js` | 0.20 | `spirit/element/search/contact/detail/test/script.js` the other relay's row, seated and not owned, is on the stream | Tuesday, December 15, 2026, 07:08 UTC |
| ❌ | `spirit/element/search/contact/row/script.js` | 0.20 | `spirit/element/search/contact/row/test/script.js` Contacts opens, 📡 Relays is chosen, and the relay's row is pressed | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/contact/row/script.js` | 0.20 | `spirit/element/search/contact/row/test/script.js` a real node has a real face, logged in | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/contact/row/script.js` | 0.20 | `spirit/element/search/contact/row/test/script.js` the browser holds the login | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/contact/row/script.js` | 0.20 | `spirit/element/search/contact/row/test/script.js` the face's desktop is drawn with Contacts on it | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/contact/row/script.js` | 0.20 | `spirit/element/search/contact/row/test/script.js` the provided node and a scratch face relay come up | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/contact/row/script.js` | 0.20 | `spirit/element/search/contact/row/test/script.js` the relay is starred at home, so its face is whole | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/contact/row/script.js` | 0.20 | `spirit/element/search/contact/row/test/script.js` the relay's panel is not the person's page | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/contact/row/script.js` | 0.20 | `spirit/element/search/contact/row/test/script.js` the relay's panel opens with its folds | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/file/row/script.js` | 0.20 | `spirit/element/search/file/row/test/script.js` a file inside carries the colours on its path elements too, and the file script.js, a word with no spirit.app.script, is light p | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/file/row/script.js` | 0.20 | `spirit/element/search/file/row/test/script.js` a scratch node comes up with its DEBUG on, and Chrome opens the words page | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/file/row/script.js` | 0.20 | `spirit/element/search/file/row/test/script.js` its path element spirit always has the colour of a word that holds, light blue | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/file/row/script.js` | 0.20 | `spirit/element/search/file/row/test/script.js` outside spirit/ no word holds, so shell/app has no colour | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/file/row/script.js` | 0.20 | `spirit/element/search/file/row/test/script.js` spirit/app, reserved and held by the spirit object as spirit.app, is light blue | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/file/row/script.js` | 0.20 | `spirit/element/search/file/row/test/script.js` spirit/contact, a word by its word.js that the page holds as spirit.contact, is light blue | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/file/row/script.js` | 0.20 | `spirit/element/search/file/row/test/script.js` spirit/element is light blue | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/file/row/script.js` | 0.20 | `spirit/element/search/file/row/test/script.js` spirit/hub is not reserved and has no colour | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/file/row/script.js` | 0.20 | `spirit/element/search/file/row/test/script.js` spirit/iconSet.json is not reserved and has no colour | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/file/row/script.js` | 0.20 | `spirit/element/search/file/row/test/script.js` spirit/job, a reserved folder with no spirit.processJob, is light purple where red was | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/file/row/script.js` | 0.20 | `spirit/element/search/file/row/test/script.js` the folder spirit/app/thing, no word, has no colour | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/file/row/script.js` | 0.20 | `spirit/element/search/file/row/test/script.js` when word.json gains the word, the same row goes light purple with no reload, there being no spirit.app.thing | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/file/row/script.js` | 0.20 | `spirit/element/search/file/row/test/script.js` when word.json is gone, the row loses its colour with no reload | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/file/row/script.js` | 0.20 | `spirit/element/search/file/row/test/script.js` with spirit.app.thing on the object, the row is light blue | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/file/tile/script.js` | 0.20 | `spirit/element/search/file/tile/test/script.js` a press on the tile is handed to press, with the file's row and path | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/file/tile/script.js` | 0.20 | `spirit/element/search/file/tile/test/script.js` a scratch node comes up with a Chrome on its face page | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/file/tile/script.js` | 0.20 | `spirit/element/search/file/tile/test/script.js` it loads through spirit.requireScript | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/file/tile/script.js` | 0.20 | `spirit/element/search/file/tile/test/script.js` its create answers one node for the file it is handed, keyed by its path | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/file/tile/script.js` | 0.20 | `spirit/element/search/file/tile/test/script.js` the tile shows the icon it is handed above the file's name, a bar for the relevance between them | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/grant/detail/script.js` | 0.20 | `spirit/element/search/grant/detail/test/script.js` a new label of its own grant repaints it, and another grant's does not | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/grant/detail/script.js` | 0.20 | `spirit/element/search/grant/detail/test/script.js` a path a server serves is not marked deprecated | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/grant/detail/script.js` | 0.20 | `spirit/element/search/grant/detail/test/script.js` a path no server serves today is not marked deprecated either | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/grant/detail/script.js` | 0.20 | `spirit/element/search/grant/detail/test/script.js` a scratch node comes up, and Chrome opens its face page | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/grant/detail/script.js` | 0.20 | `spirit/element/search/grant/detail/test/script.js` a second detail is made, on a path no server serves | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/grant/detail/script.js` | 0.20 | `spirit/element/search/grant/detail/test/script.js` destroy leaves its host empty | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/grant/detail/script.js` | 0.20 | `spirit/element/search/grant/detail/test/script.js` destroy lets its watch go | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/grant/detail/script.js` | 0.20 | `spirit/element/search/grant/detail/test/script.js` it has a Revoke button | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/grant/detail/script.js` | 0.20 | `spirit/element/search/grant/detail/test/script.js` it loads on a page, at its path on the spirit object, spirit.element.search.grant.detail, and makes its detail | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/grant/detail/script.js` | 0.20 | `spirit/element/search/grant/detail/test/script.js` it says whose grant it is and its path | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/grant/detail/script.js` | 0.20 | `spirit/element/search/grant/detail/test/script.js` its grant gone, revoked anywhere, it says so | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/grant/detail/script.js` | 0.20 | `spirit/element/search/grant/detail/test/script.js` one press only arms it: nothing is revoked | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/grant/detail/script.js` | 0.20 | `spirit/element/search/grant/detail/test/script.js` the detail says below the bubble that the grant is revoked | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/grant/detail/script.js` | 0.20 | `spirit/element/search/grant/detail/test/script.js` the second press of Revoke leaves it busy until the grant is revoked: disabled, with its turning mark | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/grant/detail/script.js` | 0.20 | `spirit/element/search/grant/detail/test/script.js` the second press revokes that grant, by its ID and its path | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/grant/detail/script.js` | 0.20 | `spirit/element/search/grant/detail/test/script.js` with no row and no table it says it is not configured, and throws nothing | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/icon/list/script.js` | 0.20 | `spirit/element/search/icon/list/test/script.js` a fresh starred face has the set too | Wednesday, December 16, 2026, 08:44 UTC |
| ❌ | `spirit/element/search/icon/list/script.js` | 0.20 | `spirit/element/search/icon/list/test/script.js` the star is put on at home | Wednesday, December 16, 2026, 08:44 UTC |
| ❌ | `spirit/element/search/icon/list/script.js` | 0.20 | `spirit/element/search/icon/list/test/script.js` the starred faces get the set through one read of the file | Wednesday, December 16, 2026, 08:44 UTC |
| ❌ | `spirit/element/search/icon/script.js` | 0.20 | `spirit/element/search/icon/test/script.js` a pick makes its value that glyph, with one bubbling change | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/icon/script.js` | 0.20 | `spirit/element/search/icon/test/script.js` a scratch node comes up, with Chrome on its face page | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/icon/script.js` | 0.20 | `spirit/element/search/icon/test/script.js` a selector and two lists made together read the icon set file once | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/icon/script.js` | 0.20 | `spirit/element/search/icon/test/script.js` an excluded glyph stays off it | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/icon/script.js` | 0.20 | `spirit/element/search/icon/test/script.js` it draws no list of its own, because its popup is the icons list's dropdown | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/icon/script.js` | 0.20 | `spirit/element/search/icon/test/script.js` it offers nothing but the icons of that file | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/icon/script.js` | 0.20 | `spirit/element/search/icon/test/script.js` it offers the icons of that file, up to the 128 rows a search shows | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/icon/script.js` | 0.20 | `spirit/element/search/icon/test/script.js` it reads the icon set file and no other, through spirit.fs.api.loadFile | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/icon/script.js` | 0.20 | `spirit/element/search/icon/test/script.js` the icon selector is made on the page | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/icon/script.js` | 0.20 | `spirit/element/search/icon/test/script.js` the selector made together with the lists offers as many icons of the file | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` Delete deletes the job on the node | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` a click puts the event line into the Extract box, written out as JSON indented by two spaces | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` a file change on the node shows as a new event line, no reload | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` a file is saved through fs.save | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` a job not there says it is no longer listed | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` a job not there shows no button | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` a job that has ended offers Delete and no Cancel | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` a running cgi app's job offers neither Cancel nor Delete | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` a scratch node of its own comes up with two planted apps, and Chrome opens its face page | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` after Delete the screen goes with the job, as close is called | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` destroy empties its host | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` it loads through requireScript as spirit.element.search.job.detail, whose create takes a host, an id and close | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` it shows its Id fact | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` it shows its Kind fact | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` it shows its Status fact | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` it shows its Updated fact | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` it shows its events box | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` it shows spirit.fs, running | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` spirit.fs offers no Cancel and no Delete | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` the page threw nothing | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` zzfail fails and stays listed | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` zzfail is switched on and run | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/detail/script.js` | 0.20 | `spirit/element/search/job/detail/test/script.js` zzsleep is switched on | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` a failed job shows ❌ failed | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` a job cancelled on the node repaints its row, no reload | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` a press on spirit.fs calls open with its key and a fill | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` a press opens a panel over the whole list, spirit.fs on it | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` a scratch node of its own comes up with two planted apps, and Chrome opens | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` all lists them all again | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` destroy empties its container | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` failed lists the failed jobs only | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` it has a Kind column | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` it has a Name column | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` it has a Progress column | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` it has a Status column | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` it has a Updated column | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` it loads through requireScript and mounts with spirit.element.search.job.list.create, given container and open | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` its close brings the list back | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` its kind filter offers, in order, all, node, servers, transient and failed | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` node lists the node's own jobs only | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` spirit.fs, the node's own, is of kind node, running | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` the node's own jobs are rows, spirit.fs among them | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` the one dot is always on the job that changed last, as the page heard it, while zzsleep is switched on | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` the page threw nothing | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` zzfail is switched on and run | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/job/list/script.js` | 0.20 | `spirit/element/search/job/list/test/script.js` zzsleep is switched on | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/provider/detail/script.js` | 0.20 | `spirit/element/search/provider/detail/test/script.js` a label left with another text is saved | Friday, December 18, 2026, 07:21 UTC |
| ❌ | `spirit/element/search/provider/detail/script.js` | 0.20 | `spirit/element/search/provider/detail/test/script.js` destroy empties its host | Friday, December 18, 2026, 07:22 UTC |
| ❌ | `spirit/element/search/provider/detail/script.js` | 0.20 | `spirit/element/search/provider/detail/test/script.js` it has a tick, off by default, that saves refuseMultipleRequests on and off | Friday, December 18, 2026, 07:21 UTC |
| ❌ | `spirit/element/search/provider/detail/script.js` | 0.20 | `spirit/element/search/provider/detail/test/script.js` it shows the row’s label and url, and tells title its icon and label | Friday, December 18, 2026, 07:21 UTC |
| ❌ | `spirit/element/search/provider/detail/script.js` | 0.20 | `spirit/element/search/provider/detail/test/script.js` the key field is no password field: plain text shown as dots, autocomplete off, empty | Friday, December 18, 2026, 07:21 UTC |
| ❌ | `spirit/element/search/provider/detail/script.js` | 0.20 | `spirit/element/search/provider/detail/test/script.js` the plugin is a dropdown, none first and then anthropic, and no text line stands for it | Friday, December 18, 2026, 07:21 UTC |
| ❌ | `spirit/element/search/provider/offer/list/script.js` | 0.20 | `spirit/element/search/provider/offer/list/test/script.js` as a dropdown it offers the pairings, and a pick is told to pick | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/element/search/provider/script.js` | 0.20 | `spirit/element/search/provider/test/script.js` a pick sets value to the provider’s id and row to its row, with one change | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/element/search/script/detail/script.js` | 0.20 | `spirit/element/search/script/detail/test/script.js` a page loads the element by itself | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/script/detail/script.js` | 0.20 | `spirit/element/search/script/detail/test/script.js` a scratch node comes up with its DEBUG on and testicle on | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/script/detail/script.js` | 0.20 | `spirit/element/search/script/detail/test/script.js` once the script detail is destroyed, its container is empty | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/script/detail/script.js` | 0.20 | `spirit/element/search/script/detail/test/script.js` the script detail's box keeps what it holds inside, its overflow not visible | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` a row pressed is handed to pick, by its key | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` a script no suite row concerns, delta, never planted, says no suite concerns it | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` a suite row written for the script shows by itself | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` as a dropdown, it shows its placeholder in its field | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` destroy leaves its container empty | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` each row shows its suite as testicleWords names it and its status, the server's word | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` it lists each suite once | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` it lists no suite row of another script | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` it lists the script's own suite rows: its own test and the general suite | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` it loads alone through spirit.requireScript and mounts with create, handed a container, a script and a pick, answering destroy | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` its columns are the run button first with no sort, then Suite and Status, each a sort trigger | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` its rows are sorted by suite, ascending | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` tests of alpha and beta are set, each in its own suite and in one general suite | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` the face page has its spirit | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` the provided node comes up again with testicle on, the scripts planted in its tree | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/list/script.js` | 0.20 | `spirit/element/search/suite/list/test/script.js` with no script, it lists every suite, each once: the general suite of both scripts once | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` as a dropdown, its all words are handed on: the field shows them | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` as a dropdown, its placeholder is handed on: the field shows it | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` create appends its own root to the container and answers it | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` destroy lets its list go: a suite row written after draws nothing | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` destroy takes its root out of the container | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` it loads alone through spirit.requireScript and mounts with create, handed a container, a script and a pick, answering destroy | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` it loads its own list, spirit/element/search/suite/list/script.js | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` its list in its root shows the suites of the script it is given, and of no other | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` its pick is handed on: a row chosen in the dropdown is handed to it, by its key | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` tests of alpha and beta are set, each in its own suite | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` the face page has its spirit | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/suite/script.js` | 0.20 | `spirit/element/search/suite/test/script.js` the provided node comes up again with testicle on, the scripts planted in its tree | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` a flip set on the node shows at the top with no press | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` a test with no row says so | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` below the title, every row of the test shows, current or not, the newest flip first | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` destroy leaves its container empty | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` each row shows the date it last ran | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` no row of another test of the same suite shows | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` once the detail is destroyed, a flip set on the node draws nothing in its container | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` the detail's title line is the test's title in full | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` the face page has its spirit | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` the provided node comes up again with testicle on and its data set aside | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` the test detail loads on its own and mounts for a given script, suite and test, answering destroy | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/element/search/testicle/detail/test/script.js` the test flips three times, passing, failing and passing, and another test of its suite is set | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/detail/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` a scratch node with its DEBUG on and a Chrome page are ready | Thursday, December 17, 2026, 19:21 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` 150 more passing tests of beta are set on the node | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` a row pressed is handed to pick, by its key | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` a row shows its result as an icon, its title, and its script and suite as testicleWords names them | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` a script chosen narrows the rows to that script's tests | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` a test flipped on the node while the list is open shows once, by its new current row | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` a test set on the node shows in the list with no press | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` destroy leaves its container empty | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` it has five columns in the order result, severity, title, script and suite, every one a sort trigger | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` it has two selectors, the script selector first, the suite selector second, each a dropdown showing all | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` it lists each test once, by its current row alone | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` it loads alone through spirit.requireScript and mounts with create(container, { pick }), answering destroy | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` opened, it shows the reds of every script, the most severe first, and no success | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` opened, red is on and green is off | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` pressing green turns both filters on | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` pressing red again turns both filters on again | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` tests of the planted scripts are set on the node, alpha's flipping test set twice | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` the face page opens in Chrome with its spirit ready | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` the provided node comes up again for this suite with testicle on and its data set aside | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` the script selector lists production scripts only: no test, no other kind of file | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` with a script chosen, the suite selector lists that script's suites alone | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` with green alone and words typed, it asks the search with no from, so no answer comes in parts | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` with no script chosen, a suite chosen shows that suite's tests of every script | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` with red off and green on, only the successes show | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` with red off, a press on green leaves it on: both off is refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` with the script unselected again, every script's tests show | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/list/script.js` | 0.20 | `spirit/element/search/testicle/list/test/script.js` with the suite unselected again, every suite shows | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a fresh page opens the search again with no words and no selector | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a press on the header of the result sorts the failures and the successes apart, a second press the other way | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a press on the script header sorts the rows by it, a second press the other way | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a press on the severity header sorts the rows by it, a second press the other way | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a press on the suite header sorts the rows by it, a second press the other way | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a press on the title header sorts the rows by it, a second press the other way | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a script chosen narrows the rows to that script's tests | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a suite chosen narrows the rows to that suite's tests | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a suite chosen with no script shows that suite's tests of every script | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` a test set on the node shows in the list with no press | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` both filters are on again | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` choosing a script asks the server again, so with alpha chosen and green alone, alpha's quiet pass shows | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` destroy leaves its container empty | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` destroy leaves the fresh search's container empty | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` each row has five columns | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` every one of its five column headers is a sort trigger | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` gamma's 2 failed tests are set on the node before the page opens | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` green is pressed on the fresh page, and both filters are on | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` green is pressed, and both filters are on | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` hovering over a script name shows its full name | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` hovering over a suite name shows its full name | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` it has the filters red and green, both on once green was pressed | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` it has two selectors, the script selector first, the suite selector second, each a dropdown | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` it lists each test once, by its current row alone | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` it loads through spirit.requireScript and mounts with create(container), answering destroy | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` tests of the planted scripts are set on the node | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the cells of each planted row can be read | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the face page has its spirit | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the fifth column is the suite as testicleWords names it | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the first column is the result as an icon: ❌ for a failure, ✅ for a success | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the fourth column is the script as testicleWords names it | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the list draws the planted tests | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the node holds 110 passing tests of beta at severity 1, 25 failing tests of alpha at 0.3, and alpha's quiet pass at 0 | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the provided node comes up again with testicle on and its data set aside | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the script selector lists production scripts only: no test, no other kind of file | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the second column is the severity with two decimals, 0.00 and 1.00 too | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the suite is unselected, and red and green are both on | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` the third column is the title, shown in full | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` typed words show the tests they find, the best match first | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` typed words show the tests they find: "fails" shows failures | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` typed words show the tests they find: "quokka" shows the quiet pass | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` when opened with no words and no selector, the reds one answer holds show, and no success | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` when opened, it shows reds only, the most severe first | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` when opened, it shows the reds, every one of gamma's 2, in its one answer | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` when opened, red is on and green is off | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` when opened, the reds show the most severe first | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with a script chosen, the suite selector lists that script's suites | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with both filters on, one answer shows, far fewer than the 171 tests, and the page asks for no more | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with both filters on, the reds show first | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with green off and red on, only the failures show | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with green off, the failures one answer holds show, and no success | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with no script chosen, a suite of two scripts is listed once | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with no script chosen, every script's tests show | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with no script chosen, the suite selector lists the suites of every script | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with red off and green on, only the successes show | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with red off and green on, the successes one answer holds show, and no failure | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with red off, a press on green leaves it on: both off is refused | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with red off, a press on red leaves it on: both off is refused | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with the script unselected again, every script's tests show | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with the script unselected, alpha's own suite chosen and green alone, alpha's quiet pass shows | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with the suite unselected again, every suite of the script shows | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with the suite unselected and no script chosen, every script's tests show again | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/search/testicle/script.js` | 0.20 | `spirit/element/search/testicle/test/script.js` with the words cleared, the reds show first again | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/element/slider/script.js` | 0.20 | `spirit/element/slider/test/script.js` a scratch node comes up, and a Chrome opens its page with the slider loaded | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/slider/script.js` | 0.20 | `spirit/element/slider/test/script.js` it is a slider: one range input, from the lowest to the highest and with the step given, wider than it is tall | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/slider/script.js` | 0.20 | `spirit/element/slider/test/script.js` it opens on a default of none showing the text given with it, and no number | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/slider/script.js` | 0.20 | `spirit/element/slider/test/script.js` it opens on its default when that is a number, the slider on it and the number shown | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/slider/script.js` | 0.20 | `spirit/element/slider/test/script.js` its ends are exactly the lowest and the highest given, whatever they are | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/slider/script.js` | 0.20 | `spirit/element/slider/test/script.js` moved from none to 1.2 and left, it shows 1.2 and no longer the text | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/slider/script.js` | 0.20 | `spirit/element/slider/test/script.js` reset returns a slider whose default is a number to that number | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/slider/script.js` | 0.20 | `spirit/element/slider/test/script.js` reset returns a slider whose default is none to none, showing the text again | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/slider/script.js` | 0.20 | `spirit/element/slider/test/script.js` the number stands beside the slider, on the same line | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/slider/script.js` | 0.20 | `spirit/element/slider/test/script.js` the same slider with the colours the other way runs from red to blue | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/slider/script.js` | 0.20 | `spirit/element/slider/test/script.js` with a gradient, the track runs from the first colour to the second | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/slider/script.js` | 0.20 | `spirit/element/slider/test/script.js` with no gradient given, the slider has none | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.20 | `spirit/element/statusBox/test/script.js` a page loads the box by itself and mounts it alone | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.20 | `spirit/element/statusBox/test/script.js` it shows the mode testicle answers: 🖖, interactive | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.20 | `spirit/element/statusBox/test/script.js` once the box is destroyed, its container is empty | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.20 | `spirit/element/statusBox/test/script.js` the node testicle provides is there with its DEBUG on and testicle's server stood in, answering the mode interactive | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.20 | `spirit/element/statusBox/test/script.js` the test publishes on testicle's job through spirit.publish | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.20 | `spirit/element/statusBox/test/script.js` when mounted, it puts one box into its container with the mode and the busy icon | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.20 | `spirit/element/statusBox/test/script.js` when the stream says idle, the box shows 🛌 | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/statusBox/script.js` | 0.20 | `spirit/element/statusBox/test/script.js` while the stream says testicle classifies, the box shows its walking icon | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/table/model/list/script.js` | 0.20 | `spirit/element/table/model/list/test/script.js` a scratch node with the agent holds two providers with models, and the model list is mounted in Chrome | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/table/model/row/script.js` | 0.20 | `spirit/element/table/model/row/test/script.js` after a reload the slider shows the number the row saved | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/table/model/row/script.js` | 0.20 | `spirit/element/table/model/row/test/script.js` dragged to the left end, it is exactly 0, saves 0 and says never | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/table/model/row/script.js` | 0.20 | `spirit/element/table/model/row/test/script.js` in a real browser, a model row is drawn on a node whose Fill added a model | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/table/model/row/script.js` | 0.20 | `spirit/element/table/model/row/test/script.js` its useProbability shows on a slider, and says never at 0 for a model Fill added | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/table/model/row/script.js` | 0.20 | `spirit/element/table/model/row/test/script.js` moved to the middle and left, it saves that number, and the row shows the number | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/table/model/row/script.js` | 0.20 | `spirit/element/table/model/row/test/script.js` moved to the right end, it saves exactly 1 and says always | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/table/row/script.js` | 0.20 | `spirit/element/table/row/test/script.js` a persona's text typed and left a second time is saved too | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/table/row/script.js` | 0.20 | `spirit/element/table/row/test/script.js` a persona's text typed and left is saved | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/table/row/script.js` | 0.20 | `spirit/element/table/row/test/script.js` a persona's text typed and left says Saved. | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/table/row/script.js` | 0.20 | `spirit/element/table/row/test/script.js` a persona's text typed and not yet left is saved when its editor is closed | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/table/row/script.js` | 0.20 | `spirit/element/table/row/test/script.js` a scratch node comes up with a persona, and Chrome on its page | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/testicleSetting/script.js` | 0.20 | `spirit/element/testicleSetting/test/script.js` a page loads the element by itself, and the panel is mounted | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/testicleSetting/script.js` | 0.20 | `spirit/element/testicleSetting/test/script.js` a scratch node comes up with its DEBUG on and testicle on | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/testicleSetting/script.js` | 0.20 | `spirit/element/testicleSetting/test/script.js` its box keeps what it holds inside, its overflow not visible | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/testicleSetting/script.js` | 0.20 | `spirit/element/testicleSetting/test/script.js` its title is "⚙ Configuration" | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/testicleSetting/script.js` | 0.20 | `spirit/element/testicleSetting/test/script.js` once the panel is destroyed, its container is empty | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/element/workBench/script.js` | 0.20 | `spirit/element/workBench/test/script.js` each tool's glyph is painted through the icon element | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/workBench/script.js` | 0.20 | `spirit/element/workBench/test/script.js` forty tools scroll down the strip, its scrollbar drawn | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/workBench/script.js` | 0.20 | `spirit/element/workBench/test/script.js` in a flex column box of 300 pixels each strip button is a square | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/workBench/script.js` | 0.20 | `spirit/element/workBench/test/script.js` in a flex column box of 300 pixels the left pane, the right pane and the centre each scroll inside themselves | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/workBench/script.js` | 0.20 | `spirit/element/workBench/test/script.js` in a flex column box of 300 pixels the workBench stays inside the box, and nothing outside scrolls | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/workBench/script.js` | 0.20 | `spirit/element/workBench/test/script.js` in a plain block box of 300 pixels each strip button is a square | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/workBench/script.js` | 0.20 | `spirit/element/workBench/test/script.js` in a plain block box of 300 pixels the left pane, the right pane and the centre each scroll inside themselves | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/workBench/script.js` | 0.20 | `spirit/element/workBench/test/script.js` in a plain block box of 300 pixels the workBench stays inside the box, and nothing outside scrolls | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/workBench/script.js` | 0.20 | `spirit/element/workBench/test/script.js` in the shell's app area, as the home page draws it, each strip button is a square | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/workBench/script.js` | 0.20 | `spirit/element/workBench/test/script.js` in the shell's app area, as the home page draws it, the left pane, the right pane and the centre each scroll inside themselves | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/workBench/script.js` | 0.20 | `spirit/element/workBench/test/script.js` in the shell's app area, as the home page draws it, the workBench stays inside the area, and nothing outside scrolls | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/workBench/script.js` | 0.20 | `spirit/element/workBench/test/script.js` the node testicle provides is there with its DEBUG on | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/workBench/script.js` | 0.20 | `spirit/element/workBench/test/script.js` the page measures a workBench in each container | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/workBench/script.js` | 0.20 | `spirit/element/workBench/test/script.js` the page measures the icon strip with one tool and with forty | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/workBench/script.js` | 0.20 | `spirit/element/workBench/test/script.js` with its scrollbar showing, no icon is pushed sideways: nothing scrolls across, no button past the scrollbar | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/element/workBench/script.js` | 0.20 | `spirit/element/workBench/test/script.js` with no scrollbar the room is kept too: the strip is as wide, and its buttons are where they were and as wide | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/eventEngine/script.js` | 0.20 | `spirit/eventEngine/test/script.js` a page's connect to the node's event stream reaches each app server as a subscribe under the node's own key | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/fs/dataset/script.js` | 0.20 | `spirit/fs/dataset/test/script.js` a node process's dataset holds spirit/server/script.js | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/fs/dataset/script.js` | 0.20 | `spirit/fs/dataset/test/script.js` a node process's dataset holds the node's own state folder, spirit/state | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/fs/dataset/script.js` | 0.20 | `spirit/fs/dataset/test/script.js` a page's dataset holds nothing of spirit/state | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/fs/dataset/script.js` | 0.20 | `spirit/fs/dataset/test/script.js` a page's dataset holds spirit/server/script.js, as everything that is on github | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/fs/dataset/script.js` | 0.20 | `spirit/fs/dataset/test/script.js` a scratch node comes up | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/fs/fileSystem/script.js` | 0.20 | `spirit/fs/fileSystem/test/script.js` the node writes no preferences.json | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/fs/fileSystem/script.js` | 0.20 | `spirit/fs/fileSystem/test/script.js` the provided node answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/fs/script.js` | 0.20 | `spirit/fs/test/script.js` a scratch node comes up | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/fs/script.js` | 0.20 | `spirit/fs/test/script.js` the node answers spirit.fs.stat of spirit/script.js | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/fs/script.js` | 0.20 | `spirit/fs/test/script.js` the world: a run root with no node, and a process asking its spirit.fs | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/fs/script.js` | 0.20 | `spirit/fs/test/script.js` with no node, the spirit.fs branch's delete removes the file from the process's own disc | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/fs/script.js` | 0.20 | `spirit/fs/test/script.js` with no node, the spirit.fs branch's load answers {path, text} from the process's own disc | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/fs/script.js` | 0.20 | `spirit/fs/test/script.js` with no node, the spirit.fs branch's save writes the file on the process's own disc | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/fs/script.js` | 0.20 | `spirit/fs/test/script.js` with no node, the spirit.fs branch's stat answers a promise of {size, changed, created} from the process's own disc | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/fs/script.js` | 0.20 | `spirit/fs/test/script.js` with no node, the spirit.fs branch's stat of a file that is not there answers the empty object | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/grant/server/script.js` | 0.20 | `spirit/grant/server/test/script.js` add of a path no server serves and no grant names is refused 404 unknown-path | Tuesday, December 15, 2026, 07:29 UTC |
| ❌ | `spirit/job/client/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` a scratch node with its DEBUG on and a Chrome page are ready | Tuesday, December 15, 2026, 06:21 UTC |
| ❌ | `spirit/job/client/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 06:21 UTC |
| ❌ | `spirit/job/engine/script.js` | 0.20 | `spirit/job/engine/test/script.js` after a kill and a restart, the state layout holds with nothing out of place | Tuesday, December 15, 2026, 06:49 UTC |
| ❌ | `spirit/job/engine/script.js` | 0.20 | `spirit/job/engine/test/script.js` after an app server is switched off and on, the state layout holds with nothing out of place | Tuesday, December 15, 2026, 06:49 UTC |
| ❌ | `spirit/job/engine/script.js` | 0.20 | `spirit/job/engine/test/script.js` after the bad names, the state layout holds with nothing out of place | Tuesday, December 15, 2026, 06:49 UTC |
| ❌ | `spirit/job/engine/script.js` | 0.20 | `spirit/job/engine/test/script.js` with an app server's folder gone, the state layout holds with nothing out of place | Tuesday, December 15, 2026, 06:49 UTC |
| ❌ | `spirit/job/peerbranchsearch/script.js` | 0.20 | `spirit/job/peerbranchsearch/test/script.js` the new list is published under targetBranch | Tuesday, December 15, 2026, 07:24 UTC |
| ❌ | `spirit/job/script.js` | 0.20 | `spirit/job/test/script.js` get, cancel and delete name the job, never by an empty name | Tuesday, December 15, 2026, 07:28 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` a chat with no thinking field comes back with the thinking text empty | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` a newer model is never sent a budget: effort with a budget gets the effort alone, and the answer comes | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` a newer model with effort high is sent adaptive thinking and the effort high, and the thinking text comes back | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` a provider that cannot be reached is a refusal, not an empty text | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` a row with no key is a refusal that names the key, and nothing goes to Anthropic | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` a scratch node comes up, and a stand-in Anthropic with a row of plugin anthropic and a pairing | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` a system message of the caller goes to Anthropic's top-level system, not into its messages | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` a wrong key is a refusal that names the key, not an empty answer, and no key with it | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` an answer with nothing in it is a refusal with its reason, never an empty text | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` an effort name Anthropic's list does not hold is refused, and nothing goes to Anthropic | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` an older model with a budget is sent enabled thinking with that budget, a max_tokens above it, and the thinking text comes back | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` an older model with a temperature of the caller's and a budget is not refused, the temperature not sent changed | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` complete sends Anthropic's native message to its messages path, the key in x-api-key, the model and a max_tokens above 0 | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` effort off with a budget is off: nothing of thinking is sent | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` effort off: no thinking and no effort are sent, and the thinking text comes back empty | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` models asks the provider's model list with the key in x-api-key and an anthropic-version, and no Bearer | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` the answer comes back in the OpenAI shape, the model's text in choices[0].message.content | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` the answer's own text is still the answer when its thinking is read out | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` the caller's max_tokens goes as given when thinking is off | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` the key is nowhere in what the caller gets | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` the name extraHigh is sent as Anthropic's xhigh, and low, medium and max as they are | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/plugin/anthropic/script.js` | 0.20 | `spirit/provider/plugin/anthropic/test/script.js` thinking on, a temperature the caller gave is not sent changed, and the caller is not refused | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` a row added without refuseMultipleRequests answers it no, in get and in search | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` a row and its secrets are there after the node restarts | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` a row holds no spent and no spentSince | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` a row with no secret is taken, and its secretsSet names none | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` a second row may have the same url | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` a secret never comes out of get | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` a secret never comes out of search | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` a set naming one secret keeps the others | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` a set that names no secret keeps the secrets set | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` add naming unusable is refused: the node writes it | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` add takes refuseMultipleRequests yes, and get and search answer it | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` add with an icon, a label and a url answers the new row's id | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` add without a label is refused | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` add without a url is refused | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` add without an icon is refused | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` delete answers the id, and the row is gone | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` get answers the row's icon, label and url | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` get answers which secrets are set, by name, in secretsSet | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` search answers items and more, ranked by the words: a row whose label holds the text comes first | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` set answers the row's id, and changes the fields it names | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` set changes refuseMultipleRequests both ways, and a set not naming it keeps it | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` set naming unusable is refused: the node writes it | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` the provided node answers | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/provider/script.js` | 0.20 | `spirit/provider/test/script.js` the row stands in node.db, in a table named provider | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` a face page opens, its stream handing a subscriber the node's snapshot | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` a page on the provided node has its stream open | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` a planted folder of the old branch shape, api.js and data.js and no script.js, is no branch: the node names it in no list and an | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` a real node has a real face on a starred relay, logged in | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` desk, off at load, is switched on from the page with app.active | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` logged in, none of boot.js, shell.css or face.css came as the relay's own file | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` logged in, the face draws the home node's shell | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` logged out by spirit.faceLogin.logout, the page shows the one field again | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` logged out, it loads nothing but spirit/script.js, the seal, spirit/shell/seal/script.js, and face.html's codeMirror files | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` logged out, the page shows one field | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` no script or doc names spirit.apiTree, spirit.relay.api, or an ask { api: { branch } } | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` on a real page, every script is loaded by spirit.requireScript when something requires it, and none from a list up front | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` on a real page, no branch's api is asked that the page neither calls nor reads the data of | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` on a real page, no branch's api is asked twice | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` on a real page, no detail is open, and none of an app detail's files is fetched | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` on a real page, no file is fetched twice as the page loads | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` on a real page, the Desk element asks desk itself with spirit.app.desk.items.search, and no reload | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` on a real page, the Desk element opens on the page that loaded before desk was on | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` on a real page, the Desk list draws and never says "the desk server did not answer" | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` on a real page, the page never asks for every branch, spirit.branch or an ask with no branch | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` on the node, spirit.branch answers with the app of the long name among the branches, and no bad-reply | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` on the node, spirit.card answers the node's card, and node.card is refused | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` on the node, spirit.subscribe opens the stream, and event.subscribe is refused | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` on the node, spirit.verb answers the verbs of the app of the long name | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` spirit.faceLogin holds state, login and logout | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` the browser holds the login | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` the desk server answers the page once switched on | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` the page called verbs as it loaded | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` the page fetched more than two scripts as it loaded | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` the provided node takes an app named over 32 bytes, planted in its tree and switched on | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` the provided node, an old-shape folder planted in its tree and desk switched off, has a headless page on it | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` the provided node, the loader's scripts planted in its tree, has a page on it | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` the relay serves /spirit/script.js | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` the relay serves /spirit/shell/seal/script.js | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/script.js` | 0.20 | `spirit/test/script.js` the relay serves the face its page | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/server/app/script.js` | 0.20 | `spirit/server/app/test/script.js` a client with the cache switch on takes the push | Tuesday, December 15, 2026, 06:51 UTC |
| ❌ | `spirit/server/app/script.js` | 0.20 | `spirit/server/app/test/script.js` a sender of a new run pushes in full, its rows take precedence, and a kept row it does not carry stays | Tuesday, December 15, 2026, 06:51 UTC |
| ❌ | `spirit/server/app/script.js` | 0.20 | `spirit/server/app/test/script.js` in server mode a subscribe under this node's own key publishes its bootstrap to its pages, none by peerPost | Tuesday, December 15, 2026, 06:51 UTC |
| ❌ | `spirit/server/app/script.js` | 0.20 | `spirit/server/app/test/script.js` it saves the cache as spirit/state/<client>/<sender key>.json | Tuesday, December 15, 2026, 06:51 UTC |
| ❌ | `spirit/server/app/script.js` | 0.20 | `spirit/server/app/test/script.js` past the limit, a branch with a shed of its own is shed by it, never by the app server's default | Tuesday, December 15, 2026, 06:51 UTC |
| ❌ | `spirit/server/app/script.js` | 0.20 | `spirit/server/app/test/script.js` past the limit, a branch with no cache rules of its own loses its oldest rows first, and the newest stay | Tuesday, December 15, 2026, 06:51 UTC |
| ❌ | `spirit/server/app/script.js` | 0.20 | `spirit/server/app/test/script.js` started again, it reads its cache back before it subscribes | Tuesday, December 15, 2026, 06:51 UTC |
| ❌ | `spirit/server/app/script.js` | 0.20 | `spirit/server/app/test/script.js` the cache keeps to the node cap, 16 MB and never below 4 MB, past it rows go | Tuesday, December 15, 2026, 06:51 UTC |
| ❌ | `spirit/server/app/script.js` | 0.20 | `spirit/server/app/test/script.js` within the limit the cache keeps every row the sender sends, no filtering on the client side | Tuesday, December 15, 2026, 06:51 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` "/" answers as text/html | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` JSON that is not an object is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a Chrome page opens at "/" | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a Content-Length far past what is sent is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of "/" answers 200 | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of * is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of /#x is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of /% is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of /%00 is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of /%2e%2e/%2e%2e/etc/passwd is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of /%E0%A4%A is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of /%zz is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of /.. is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of /../../../../etc/passwd is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of //api//spirit is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of /?% is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of /api/%2e%2e/spirit is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of /index.html%00.js is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of /shell/%2f%2f..%2f..%2fetc is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of /spirit/../../spirit/state/node.json is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of /spirit/element/../../../spirit/state/identity.json is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of /spirit/script.js is still the spirit object, the file, beside the door | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of /zz/../../spirit/state/node.json is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of a path climbing by backslashes to relay-state is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a GET of a path of 9001 letters is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to * is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to /#x is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to /% is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to /%00 is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to /%2e%2e/%2e%2e/etc/passwd is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to /%E0%A4%A is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to /%zz is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to /.. is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to /../../../../etc/passwd is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to //api//spirit is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to /?% is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to /api/%2e%2e/spirit is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to /index.html%00.js is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to /shell/%2f%2f..%2f..%2fetc is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to /spirit/../../spirit/state/node.json is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to /spirit/element/../../../spirit/state/identity.json is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to /zz/../../spirit/state/node.json is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to a path climbing by backslashes to relay-state is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a POST to a path of 9001 letters is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a bare JSON string is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a body cut off half-way is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a body nested 5000 levels deep is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a body of JSON null is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a body of invalid UTF-8 bytes is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a body one byte past BODY_MAX is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a body that is not JSON is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a call POSTed to /spirit is answered: spirit.card answers this node's card | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a call named __proto__ is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a call named constructor.prototype is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a caller of its own, its node a stand-in answering as the handler does, has its answers to a good and a bad reply | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a header line with no colon is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a post with Content-Type multipart and no boundary is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a post with Content-Type text/plain is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a post with no Content-Type is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` a request line that is not HTTP is answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` after every batch thrown at /spirit, the node answered a plain call in time | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` arguments with a __proto__ key are answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` arguments with a constructor key are answered, and the node still answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` on the page at "/", spirit.readyPromise settles, as on face.html | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` the body of "/" is spirit/shell/face.html as it stands on the disc | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` the node is still running and answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` the node, restarted for the verbs that act, comes up, with every app server it turned on named in its api | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` the page at "/" has the spirit object | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` the page at "/" loads face.html's own scripts first | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` the provided node answers | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` the provided node for the garbage comes up, with every app server it turned on named in its api | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` the verbs that act took the whole garbage, bad strings, missing, extraneous and pairs, without crashing or hanging; the built-in | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/server/script.js` | 0.20 | `spirit/server/test/script.js` the verbs that do not act took all their garbage, pairs included, without crashing or hanging | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/testicle/test/any/branchRules/script.js` | 0.20 | `spirit/testicle/test/any/branchRules/test/script.js` the provided node, started again with the branch planted in its tree, comes up with an address in front of it that counts what r | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/testicle/test/any/branchRules/script.js` | 0.20 | `spirit/testicle/test/any/branchRules/test/script.js` the rule is run on two scripts in two branches, handed that node as testicle hands one | Friday, December 18, 2026, 07:23 UTC |
| ❌ | `spirit/testicle/test/any/pollutionRules/script.js` | 0.20 | `spirit/testicle/test/any/pollutionRules/test/script.js` the provided node comes up with the three scripts planted in its tree | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.20 | `spirit/testicle/test/app/browser/mountRules/test/script.js` a script that never ends is planted, in the provided node's tree | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/testicle/test/app/browser/mountRules/script.js` | 0.20 | `spirit/testicle/test/app/browser/mountRules/test/script.js` the general test is run on six elements, the hang among them, and watched from outside | Friday, December 18, 2026, 07:17 UTC |
| ❌ | `spirit/testicle/test/browser/formRules/script.js` | 0.20 | `spirit/testicle/test/browser/formRules/test/script.js` a headless Chrome comes up | Friday, December 18, 2026, 07:15 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.20 | `spirit/testicle/test/browser/pageRules/test/script.js` a script that never ends is planted, in the provided node's tree | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/testicle/test/browser/pageRules/script.js` | 0.20 | `spirit/testicle/test/browser/pageRules/test/script.js` the general test runs on six elements with the hung script among them, watched from outside | Friday, December 18, 2026, 07:16 UTC |
| ❌ | `spirit/testicle/testReport/script.js` | 0.20 | `spirit/testicle/testReport/test/script.js` with no node a suite reports nowhere and still prints its lines | Friday, December 18, 2026, 07:20 UTC |
| ❌ | `spirit/type/object/scriptFile/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 18:32 UTC |
| ❌ | `spirit/type/object/testiclePreferences/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 17:20 UTC |
| ❌ | `spirit/type/string/file/script/testicle/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 16:32 UTC |
| ❌ | `spirit/type/string/path/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 15:54 UTC |
| ❌ | `spirit/type/string/word/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 15:14 UTC |
| ❌ | `spirit/word/script.js` | 0.20 | `spirit/testicle/run/browser/script.js` the shared scratch node comes up | Tuesday, December 15, 2026, 13:37 UTC |
| ❌ | `spirit/zz/code.js` | 0.20 | `spirit/testicle/run/none/script.js` every production script has its own test | Friday, December 18, 2026, 07:24 UTC |
| ❌ | `spirit/zz/code.js` | 0.20 | `spirit/testicle/run/none/script.js` the module handed has test files of its own, and they are read | Friday, December 18, 2026, 07:19 UTC |
| ❌ | `spirit/zz/code.js` | 0.20 | `spirit/testicle/run/none/script.js` there are suites to judge | Friday, December 18, 2026, 07:19 UTC |
