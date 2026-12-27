# callback

The base of every callback the agent's job.run makes: `{head, answer}`, head the run's `runHead`, answer left open and optional (left out when the run was not answered).

A run's `replyType` names a type derived from this one: the same two members, the same head, the answer a type script of the caller's (Andy, goal/G49.75: "the reply-type MUST be a derivative of the fucking callback type"). The agent checks each reply against this type and against the one the run named (Andy, goal/G49.75: "the agent must check reply against the callback type AND the specified type from the run verb").

The tests load the type, check its members, that a head with any answer or alone passes, that a callback without head or with a stray member is refused, and that plainTextCallback and gapsCallback derive from it.
