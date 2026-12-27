# spirit/type/object/runHead/test/script.js

The test of `spirit/type/object/runHead/script.js`, and of no other module.

runHead is the head of an agent run as job.run hands it to a callback: job, model and provider (texts), mode (`spirit/type/string/replyMode/script.js`: answered, cut short or not answered), why when not answered, startTime, executionTime, and tokensIn and tokensOut. It is the one definition of that head (Andy, goal/G49.75, 2026-12-25: *"I WANT NO FUCKING ... HADROLLED SHIT VERSIONS OF THE SAME THING"*): plainTextCallback, gapsCallback and the cognitive judgement name it.

The checks: it loads; a full head passes, its default too, and one with no tokens; a head lacking the model, provider, mode or time is refused; a mode outside the three is refused; a member it does not name is refused.
