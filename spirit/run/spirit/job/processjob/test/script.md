# spirit/job/processjob/script.js — its own test

THE TESTS OF spirit/job/processjob/script.js, and of no other script (goal/G49.19, box v13: "spirit.processJob() leaves
spirit/script.js and becomes spirit/job/processjob/script.js"; "processJob is required by its path ... by every caller ...
The spirit object keeps no copy and no member of it"). What it did as spirit.processJob it does by its path: a process the
node started as a job reports on that job by spirit.publish (event.publish before goal/G49.23, box v22 Part 2) with its own
id (SPIRIT_JOB_ID), one post.
A fake node on a free port takes the posts; a scratch run root names it in its environment.json, so no real node is asked.

## What it judges

- a process of a scratch run root naming a fake node runs processJob by its path
- spirit/job/processjob/script.js exposes an object holding watch, settled, report, log, complete, fail, publish, cycle, start, progress and end
- start, progress and end publish by spirit.publish with the job's id, in that order
- a second start while a job is open is refused job-open
- a function given to watch is told what start, progress and end publish
- report goes out by spirit.publish with the job's id and its patch
- settled resolves only once every report sent has been answered
- it posts nothing but spirit.publish: no job.update
- in a process the node did not start as a job, report is refused no-job

## The eta of a progress (goal/G49.70)

Box v48 (the shape is Andy's word): `progress(done, total, text)` takes an optional fourth argument, the eta in ms; given, it is published as `app.job.eta` of that progress; left out, the progress has no eta. The test child calls progress once without it and once with it, so two progresses are published.
