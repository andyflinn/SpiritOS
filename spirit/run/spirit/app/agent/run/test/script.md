# spirit/app/agent/run/script.js — its own test

One run of a job (goal/G49.49, box v7). Its test: `./script.js`, asked on its own with no node. A run that picks a model by its use probability, and the reply it wraps for its callback (goal/G49.51), are asked of a
scratch node, in `../../job/test/`. The jobs here hold no model (box v15, point 2).

## What its test judges

It hands out `runs`; job.run.json declares values by the textMap type and callback.call by the route type (goal/G49.52, goal/G49.69: a verb name is a route), the verb file's argument check refuses values and a callback of another shape, and the run holds no hand check of either; a variable given no value is refused, naming it;
a job with no text is refused; a run answers `{run}` at once, a new one each time; a callback that names no verb is given
up and published as news of the server's job, naming it.

A callback whose app is not running, or switched off and so not served (`app-not-served`, since an app switched off is served no more), is tried again until the app is back, the model asked once.

A run with `json` true sends `response_format: {type: "json_object"}` to the model, a verb argument the openaichat `complete` declares (Andy, goal/G49.65: *"the veb change in fuck openaichat is approved"*); without it, none is sent.

Not covered: that a refused or a timed-out callback is not repeated.

## What its test must try to break

A run that starts on bad arguments; a variable sent unfilled; a lost callback that no news says.

## The reply type of a job (goal/G49.60, issue 15, option A, Andy)

A job file may name a `replyType`, a `spirit.type.object` path. Run with `json` true, the parsed answer is checked against that type: one that passes reaches the callback as `answer`, beside the head and with no `reply` text; one of the wrong shape is a failed call like a refusal, the next rated model is asked, and when every model fails the `not answered` names each model and holds no answer. A job file with no `replyType` gets the reply text and no `answer`, as before.
