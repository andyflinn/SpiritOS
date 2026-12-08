# spirit/type/object/agentReply/test/script.js

The tests of spirit/type/object/agentReply/script.js (goal/G49.58; Andy, 2026-12-08 10:19: "the callback argument must be defined as type, and it includes meta info about with provider and model took how long to execute the job"): the one argument a job's callback is made with, a head saying the run and a reply, the answer text; judged by the one argument check, spirit.checkArgs. The name agentReply is cw's proposal in the box, which Andy has not ruled.

- The script exists and loads, with members, defaultValue and ruleDescription.
- A head with the provider, the model and the time it took, and a reply text, pass the check, and so does its defaultValue.
- A head lacking the provider, the model or the time it took is refused.
- A reply that is no text is refused, naming the member; a missing reply is refused, and so is a member the type does not name.
- What is no object (null, a list, a string, a number) is refused.
