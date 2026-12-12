# spirit/testicle/test/any/processRules, one job system

goal/G49.60. Andy: *"HOW MANY MOTHERFUCKING JOB SYSTEMS DOES SPIRITOS NEED?"* and *"HOW THE FUCK WAS IT EVEN POSSIBLE FOR TESTICLE TO INSTITUTE ITS OWN ... THAT HAS NO RULES I KNOW ABOUT"*. Its test is `./script.js`.

## Requirements

- The general rule hands out `appliesTo`, `resource` none, `own` false, `forbids` and `checks`, like the other general rules.
- Its one check, titled *no production file outside spirit/job starts or times a process by itself*, is red when a production `.js` outside `spirit/job/` requires `child_process` and is on no list; green for the same file under `spirit/job/`, for a test file, and for a tree with no `child_process` at all.
- The short list of files that stay is Andy's to approve; the rule carries it as data and the testicle engine is not on it.

## What it must catch

A module that starts, times or kills a process on its own beside the one job system.
