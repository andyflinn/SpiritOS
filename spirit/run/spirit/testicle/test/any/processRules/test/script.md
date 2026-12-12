# spirit/testicle/test/any/processRules, one job system

goal/G49.60. Andy: *"HOW MANY MOTHERFUCKING JOB SYSTEMS DOES SPIRITOS NEED?"* and *"HOW THE FUCK WAS IT EVEN POSSIBLE FOR TESTICLE TO INSTITUTE ITS OWN ... THAT HAS NO RULES I KNOW ABOUT"*. Its test is `./script.js`.

## Requirements

- The general rule hands out `appliesTo`, `resource` none, `own` false, `forbids` and `checks`, like the other general rules.
- Its one check, titled *only the job system spins processes*, is red when a `.js` outside `spirit/job/` requires `child_process` or `node:child_process`, with no list and no exception (Andy: *"ASSERT THAT ONLY THE SpiritOS job system may fucking spin processes"*); green for the same file under `spirit/job/` and for a tree with no `child_process` at all.
- There is no list: whoever needs a process asks spirit/job for it.

## What it must catch

A module that starts, times or kills a process on its own beside the one job system.

- A test file is no exception (Andy: *"even an idiot sees the cheaters loop-hole ... testicle is the only entity running test scripts"*): a test that needs a process or a node asks the test tools, which ask spirit/job.
