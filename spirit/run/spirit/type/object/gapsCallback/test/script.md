# spirit/type/object/gapsCallback/test/script.js

The test of `spirit/type/object/gapsCallback/script.js`, and of no other module.

gapsCallback is what the agent's job.run hands the gaps job's complain: the run's head (`spirit/type/object/runHead/script.js`) and, when answered, the model's answer, a `spirit/type/object/gapsAnswer/script.js`; a run not answered hands the head alone. Andy, goal/G49.75, 2026-12-25: *"the callback can leave it's response field open but the motherfucking complain verb (compatible with callback) can fucking well define what the shape of the response-data is"*.

The checks: it loads; its members are exactly head and the optional answer; an answered run and a not answered one pass, its default too; an answer of another shape is refused; a loose reply text is refused.
