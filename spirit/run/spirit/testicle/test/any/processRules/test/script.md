# spirit/testicle/test/any/processRules, one job system

Its test is `./script.js`. SpiritOS has one job system, spirit/job; no other module starts, times or kills processes.

## Requirements

- The general rule hands out `appliesTo`, `resource` none, `own` false, `forbids` and `checks`, like the other general rules.
- Its one check, titled *only the job system spins processes*, is red when a `.js` outside `spirit/job/` requires `child_process` or `node:child_process`, with no list and no exception; green for the same file under `spirit/job/` and for a tree with no `child_process` at all.
- There is no list: whoever needs a process asks spirit/job for it.

## What it must catch

A module that starts, times or kills a process on its own beside the one job system.

- A test file is no exception: testicle is the only one that runs test scripts, and a test that needs a process or a node asks the test tools, which ask spirit/job.
