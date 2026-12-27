# spirit/app/desk/type/object/plainTextCallback/test/script.js

The test of `spirit/app/desk/type/object/plainTextCallback/script.js`, and of no other module.

plainTextCallback is what the agent's job.run hands the callback of a run whose replyType is the agent's own `spirit/type/object/plainText/script.js`: the run's head, a `spirit/type/object/runHead/script.js`, and, when answered, the answer, the reply text wrapped as {text}. Andy, goal/G49.75, 2026-12-25: *"A FUCKING KNOWN PLAINTEXT FUCKING REPLY CAN BE A FUCKING SPIRIT TYPE REPLY, TOO"*, *"the fucking plaintext reply type is the ONLY reply typle known/owned by the fucking agent app"*. Desk's chat.reply, the box review's callback, asks it.

The checks: it loads; its members are exactly the head and the optional answer; a head with an answer passes, a head alone too, and its default; a loose reply text is refused; an answer with no text, a text that is no string or an unnamed member is refused; a mode outside the three is refused.
