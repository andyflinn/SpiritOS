# spirit/app/testicle/cognitive/job/gaps — the first cognitive job app

goal/G49.58, step 5 (box v31, part B); Andy: *"each cognitive jobs is it's own cgi-one-shot-job-branch"*. Its test is `./script.js`.

## Requirements

- Its folder is a cgi app and a branch: `cgi/script.js`, `script.js`, `client/script.js`, `manifest.json` and the element beside them, no server.
- It declares the verbs `run` and `complain`, each in its own json: `run` takes `script` (a scriptSelect, empty for all) and answers `{}`; `complain` takes `script` and `answer` (an agentReply) and answers `{}`.
- Its job file, `cognitive/job/gaps.json`, is a cognitiveJob whose prompt names `@script`, `@test` and `@doc`, asks per export for its test and its spec line and the gaps the other way, gives the severity in five steps (0.1, 0.3, 0.5, 0.7, 0.9), and says the model writes no file and answers JSON text.
- A run on a script makes one agent run, one prompt, the three whole files in it; the model's answer, JSON `{gaps: [{sentence, severity}]}`, is checked and filed as `documentationJudged`, `{hash, gaps}`, in the `test/script.json` in the script's test folder (the hash is `judgedHash`'s), its other fields kept, the old `staleDocumentation` text too; the file is made when there is none; a sentence repeated is filed once, at the higher severity. An answer that is no valid JSON of that kind (no JSON, a severity outside 0 to 1) files nothing.
- What the job files lives under the key `gaps` of the `test/script.json`, never at its root (goal/G49.60, issue 2; Andy: *"gaps:{} what the file currently holds, moved one key deeper"*): `documentationJudged` and `documentationAttempt` are `gaps.documentationJudged` and `gaps.documentationAttempt`; a file that still holds `documentationJudged` at the root has it moved under `gaps` when the job next writes it, its runs kept; a file the job makes new holds only `gaps`; the file's other roots (spec, fact, other) stay as they are.
- A script whose agent run fails keeps its `test/script.json` byte for byte; one whose `test/script.json` cannot be written does not stop the app.
- A run with an empty script asks `testicle.search` (blank script, the job file as the suite, the job's test title, `due`) and goes through the scripts it answers, one agent run at a time, never two together (goal/G49.65).
- What the job finds it reports with `testicle.result`: its test title, the job file as the suite, red or green (green: no gaps), the time the examination took, and as severity the average of the top 3 severities of every batch the `test/script.json` holds.
- A judging that fails is not reported: the script stays due.
- An answer its own callback refuses (the agent's `agentGaveUp` for it) is noted as a failed `documentationAttempt` with the reason, within seconds, and the job goes on (goal/G49.65, Andy: *"WHY DO YOU NOT FIX FUCKING \"DEEPER FAULT\""*).
- The general test `cognitiveRules` is gone.
- `complain` refuses what is no script.
- A run holds no `prompt` field, whether the job or `complain` filed it (Andy, goal/G49.60: *"remove the prompt field from the runs it repeats"*): the prompt is the job file's, not repeated in every run.
- `spirit.job.cancel` on the job's own id, `spirit.app.testicle.cognitive.job.gaps`, ends its loop over the scripts (Andy, goal/G49.60: *"no way to turn it off"*): of four scripts owed, a request already out may answer, but the model is asked for at most one more.
- A run's head names its job by the job file's spirit path, `spirit/app/testicle/cognitive/job/gaps/cognitive/job/gaps.json`, not by a bare name (Andy, goal/G49.60: *"in the script.json: \"job\": \"identifyDocStaleness\", put the motherfucking spirit path of the fucking job!"*).
- A script's test/script.json keeps only its newest run under `gaps.documentationJudged.runs`, one entry (Andy, goal/G49.60: *"i think the latest run is good enough for the script.json file"*): a judging replaces the run there, whatever the file held before.
