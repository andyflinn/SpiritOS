# spirit/type/object/cognitiveJob/test/script.js

The tests of spirit/type/object/cognitiveJob/script.js (goal/G49.58, step 4; Andy, 2026-12-08 10:08: "every <branch> may have a sub-folder set <branch>/cognitive/job/ that contains <name>.json files for job, primarily the prompt. (optionally temparature and max_tokens"): the type holds the three members of such a file and is judged by the one argument check, spirit.checkArgs.

- The script exists and loads, with members, defaultValue and ruleDescription.
- Its members are prompt, temperature and maxTokens, and no other.
- A prompt alone passes the check, and so does a prompt with a temperature and a token limit, and its defaultValue.
- A missing prompt is refused, naming it.
- A temperature outside 0 to 2 and -1, and a token limit below 0, are refused, naming the member.
- A member the type does not name is refused, and so is what is no object.

- `isPlace(path)` says whether a path is a cognitive job file: a .json directly in a cognitive/job folder.
- A job file names no replyType: the run names it (Andy, goal/G49.75, 2026-12-25: *"the agents run verb carries the reply type path"*); a job file naming one is refused.
