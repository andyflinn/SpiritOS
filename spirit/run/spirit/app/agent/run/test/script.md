# spirit/app/agent/run/script.js — its own test

One run of a job (goal/G49.49, box v7). Its test: `./script.js`, asked on its own with no node. A run that picks a model by its use probability, and the reply it wraps for its callback (goal/G49.51), are asked of a
scratch node, in `../../job/test/`. The jobs here hold no model (box v15, point 2).

## What its test judges

It hands out `runs`; job.run.json declares values by the textMap type and callback.call by the route type (goal/G49.52, goal/G49.69: a verb name is a route), the verb file's argument check refuses values and a callback of another shape, and the run holds no hand check of either; a variable given no value is refused, naming it;
a job with no text is refused; a run answers `{run}` at once, a new one each time; a callback that names no verb is given
up and published as news of the server's job, naming it.

A callback whose app is not running, or switched off and so not served (`app-not-served`, since an app switched off is served no more), is tried again until the app is back, the model asked once: again as soon as the node reports an app server running, and at the latest every 2 s.

A run whose replyType names an answer type of the caller's sends `response_format: {type: "json_object"}` to the model, a verb argument the openaichat `complete` declares (Andy, goal/G49.65: *"the veb change in fuck openaichat is approved"*); a plainTextCallback run sends none.

Not covered: that a refused or a timed-out callback is not repeated.

## What its test must try to break

A run that starts on bad arguments; a variable sent unfilled; a lost callback that no news says.

## The reply type of a job (goal/G49.60, issue 15, option A, Andy)

Every run names a `replyType` (Andy, goal/G49.75, 2026-12-25: *"the agents run verb carries the reply type path"*), in place of the old json switch. It names a callback type derived from `spirit/type/object/callback/script.js`: the same head, its answer a type script of its own (Andy, the same day: *"the reply-type MUST be a derivative of the fucking callback type"*). The tests use `plainTextCallback` for text, `gapsCallback` for a typed answer and the base callback itself for any JSON. Before calling back the agent checks the whole callback against the base type and the type the run named (Andy: *"the agent must check reply against the callback type AND the specified type from the run verb"*); one that passes reaches the callback as `answer` beside the head, with no `reply` text; one of the wrong shape, or prose where JSON is due, is a failed call like a refusal, the next rated model is asked, and when every model fails the `not answered` names each model and holds no answer. A replyType that is no type script, or a type that is no callback type (textMap, the agent's own plainText), refuses the run.

The agent knows only text or JSON, never a shape of its own (Andy, the same day: *"THE FUCKING AGENNT ONLY CHECK THAT THE FUCKING REPLY IS JSON"*). What a text job's callback is handed passes `spirit/app/desk/type/object/plainTextCallback/script.js`; a JSON job's head passes `spirit/type/object/runHead/script.js` (Andy: *"THIS FUCKING AGENT.run/callback shape MUST BE FUCKING ASSERTED!"*).

## The slow stand-in (goal/G49.75, Q128)

The stand-in model holds back its answer to a `slowjob` prompt half a second, so a run is still at work while the checks around it look; a run answers `{run}` within that half second. Andy, 2026-12-25, Q128 *"may the agent run slow stand-in answer in 0.5 s, not 14 s, and the check that a run outlives the node 12 s app wait go, since job.run answers at once anyway?"*: *"yes."* The run is no call the node times: `job.run` answers at once, and that is checked.
