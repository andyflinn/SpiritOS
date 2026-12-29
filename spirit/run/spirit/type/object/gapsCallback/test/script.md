# spirit/type/object/gapsCallback/test/script.js

The test of `spirit/type/object/gapsCallback/script.js`, and of no other module.

gapsCallback is what the agent's job.run hands the gaps job's complain: the run's head (`spirit/type/object/runHead/script.js`) and, when answered, the model's answer, a `spirit/type/object/gapsAnswer/script.js`; a run not answered hands the head alone. The callback leaves its answer field open; the complain verb, compatible with the callback, defines the shape of the answer.

The checks: it loads; its members are exactly head and the optional answer; an answered run and a not answered one pass, its default too; an answer of another shape is refused; a loose reply text is refused.
