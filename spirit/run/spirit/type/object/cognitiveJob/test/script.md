# spirit/type/object/cognitiveJob/test/script.js

The tests of spirit/type/object/cognitiveJob/script.js: a <branch>/cognitive/job/<name>.json file names a job, mainly its prompt, and optionally its temperature and max_tokens. The type holds the three members of such a file and is judged by the one argument check, spirit.checkArgs.

- The script exists and loads, with members, defaultValue and ruleDescription.
- Its members are prompt, temperature and maxTokens, and no other.
- A prompt alone passes the check, and so does a prompt with a temperature and a token limit, and its defaultValue.
- A missing prompt is refused, naming it.
- A temperature outside 0 to 2 and -1, and a token limit below 0, are refused, naming the member.
- A member the type does not name is refused, and so is what is no object.

- `isPlace(path)` says whether a path is a cognitive job file: a .json directly in a cognitive/job folder.
- A job file names no replyType: the run names it; a job file naming one is refused.
