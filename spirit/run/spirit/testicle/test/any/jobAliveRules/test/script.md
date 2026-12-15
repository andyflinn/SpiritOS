# jobAliveRules

goal/G49.70, Andy 2026-12-15: the node knows a job is alive and sends ticks; a face knows a cgi job is over when the ticks stop, and by nothing else.

## Requirements

- It hands out { appliesTo, resource none, own false, forbids, checks }; appliesTo takes a face (a script under an element folder), never a test, a vendored file, the monitor task, or the search job row and detail.
- A face that holds an array of two or more of the ending words (completed, failed, cancelled, stopped) to decide whether a job is alive is a red billed to it; a face that asks the job client's running or aliveFor is green.
- A single status word compared for display, a word in a string, or an array of other words is no list.

## What its test must try to break

A rule that only finds the list in the one spelling of today; a rule that reds a display comparison; a rule that judges a test or the excepted faces.
