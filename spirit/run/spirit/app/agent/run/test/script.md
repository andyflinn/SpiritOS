# spirit/app/agent/run/script.js — its own test

One run of a job (goal/G49.49, box v7). Its test: `./script.js`, asked on its own with no node. A run with a model, a
provider and a callback that lands is asked of a scratch node, in `../../job/test/`.

## What its test judges

It hands out `runs`; values and a callback of another shape are refused; a variable given no value is refused, naming it;
a job with no text is refused; a run answers `{run}` at once, a new one each time; a callback that names no verb is given
up and published as news of the server's job, naming it.

Not covered: that a refused or a timed-out callback is not repeated.

## What its test must try to break

A run that starts on bad arguments; a variable sent unfilled; a lost callback that no news says.
