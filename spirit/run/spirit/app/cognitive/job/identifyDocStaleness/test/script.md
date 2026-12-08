# spirit/app/cognitive/job/identifyDocStaleness — the first cognitive job app

goal/G49.58, step 5 (box v31, part B); Andy: *"each cognitive jobs is it's own cgi-one-shot-job-branch"*. Its test is `./script.js`.

## Requirements

- Its folder is a cgi app and a branch: `cgi/script.js`, `script.js`, `client/script.js`, `manifest.json` and the element beside them, no server.
- It declares the verbs `run` and `complain`, each in its own json: `run` takes `script` (a scriptSelect, empty for all) and answers `{}`; `complain` takes `script` and `answer` (an agentReply) and answers `{}`.
- Its job file, `cognitive/job/identifyDocStaleness.json`, is a cognitiveJob whose prompt names `@script` and `@doc`.
- A run on a script makes one agent run, one prompt, the script and its `test/script.md` in it; the model's answer text is filed as `staleDocumentation` in the `test/script.json` in the script's test folder, its other fields kept; the file is made when there is none; an empty answer empties the field.
- A script whose agent run fails keeps its `test/script.json` byte for byte; one whose `test/script.json` cannot be written does not stop the app.
- A run with an empty script goes through the scripts one agent run at a time, never two together.
- `complain` refuses what is no script.
