# spirit/app/testicle/cognitive/job/gaps — the first cognitive job app

goal/G49.58, step 5 (box v31, part B); Andy: *"each cognitive jobs is it's own cgi-one-shot-job-branch"*. Its test is `./script.js`.

It runs on the node its runner provides (goal/G49.70), never stopping or restarting it (goal/G49.75): it switches testicle off, plants its scripts, the verb file it narrows and a testicle state of its own through spirit/testicle/planter, removes every test/script.md the same way, switches testicle on again, and at its end deletes the provider, offer and model it added, makes the old default offer the default again, and puts every planted file back. The stand-in model holds a slow answer only while the test that watches the file before the answer asks it to.

## Requirements

- Its folder is a cgi app and a branch: `cgi/script.js`, `script.js`, `client/script.js`, `manifest.json` and the element beside them, no server.
- It declares the verbs `run` and `complain`, each in its own json: `run` takes `script` (a scriptSelect, empty for all) and answers `{}`; `complain` takes `script` and `answer` (an agentReply) and answers `{}`.
- Its job file, `cognitive/job/gaps.json`, is a cognitiveJob whose prompt names `@script`, `@test` and `@doc`, asks per export for its test and its spec line and the gaps the other way, gives the severity in five steps (0.1, 0.3, 0.5, 0.7, 0.9), and says the model writes no file and answers JSON text.
- A run on a script makes one agent run, one prompt, the three whole files in it; the model's answer, JSON `{gaps: [{sentence, severity, confidence, quote}]}`, is checked and filed as the `cognitive` object of the `test/script.json` in the script's test folder, its other fields kept, the old `staleDocumentation` text too; the file is made when there is none; a sentence repeated is filed once, at the higher severity. An answer that is no valid JSON of that kind (no JSON, a severity or confidence outside 0 to 1) files nothing.
- `cognitive` is ONE object, the newest judgement, each new one replacing it (goal/G49.60, v46; Andy: *"ONE FUCKING object cognitive, that contains one gaps array"*): its members are `job` (the job id `spirit.app.testicle.cognitive.job.gaps`, not a path), `head` (the callback's head as it came: model, mode, times, tokens) and `gaps`, in that order and nothing else, no runs array and no prompt. A file the job makes new holds only `cognitive`; the file's other roots (spec, fact, other) stay as they are. A format change is a clear, not a migration: an old `gaps` root is neither read nor moved. A failed judging leaves the object as it was and notes `attempt` (script, time, state failed, reason) in it; a judging that succeeds replaces the whole object, so an earlier `attempt` is gone; with no earlier judgement the failure makes the object hold `attempt` alone, and no gaps.
- A script whose agent run fails keeps its judgement as it was and gets only the `attempt` note; one whose `test/script.json` cannot be written does not stop the app.
- A run with an empty script asks `testicle.search` (blank script, the job file as the suite, the job's test title, `due`) and goes through the scripts it answers, one agent run at a time, never two together (goal/G49.65).
- What the job finds it reports with `testicle.result`: its test title, the job file as the suite, red or green (green: no gaps), the time the examination took, and as severity the average of the top 3 severities of the `cognitive` object's gaps.
- A judging that fails is not reported: the script stays due.
- An answer its own callback refuses (the agent's `agentGaveUp` for it) is noted as a failed `attempt` with the reason, within seconds, and the job goes on (goal/G49.65, Andy: *"WHY DO YOU NOT FIX FUCKING \"DEEPER FAULT\""*).
- A callback taken ends the run's wait for that script at once, whether it filed a judgement or nothing (the scriptJson switch off, a file of the old shape): complain runs in a process of its own, as every call of a cgi app but `run` does, and tells the run on the job's stream which script it heard (goal/G49.70; before, the run waited its whole ten minutes for a script whose callback filed nothing).
- The general test `cognitiveRules` is gone.
- `complain` refuses what is no script.
- The `cognitive` object holds no `prompt` field, whether the job or `complain` filed it (Andy, goal/G49.60: *"remove the prompt field from the runs it repeats"*): the prompt is the job file's, not repeated in the file.
- `spirit.job.cancel` on the job's own id, `spirit.app.testicle.cognitive.job.gaps`, ends its loop over the scripts (Andy, goal/G49.60: *"no way to turn it off"*): of four scripts owed, a request already out may answer, but the model is asked for at most one more.

- Its run.json marks script optional with a trailing ? on the type (as testicle/run.json does), so the Run panel draws a button alone and no dropdown (Andy: *"testicle fucking well knows that it should only start spirit.app.testicle.cognitive.job.gaps"*).

- Its manifest label is `Gaps` (Andy: *"IT's MOTHERFUCKING G.A.P.S"*), the word the Run panel shows.

- Pressing Run on a node where testicle runs and the gaps job was never switched on is answered, never `app-not-served` (Andy: *"no app by that name runs a server here"*; *"LOTS OF FUCKING GAPS IN THE TESTS"*): the earlier tests all started the app by naming it in the node's servers; the test switches the gaps job off and takes its node.json away, presses Run, then puts it back and switches the job on again.

## The file is one scriptJson (goal/G49.60, issue 15)

`complain` files into a `test/script.json` only if the file stays a `spirit.type.object.scriptJson`: planted with a fact that is no scriptFact (`reds` a word), a valid answer files nothing and the file stays as it was. The attempt note, which the job files beside a judgement, goes through the same check, so for such a file the failure is told in the job's progress and not noted in the file.

A `test/script.json` that holds only an old `gaps` root is no `scriptJson`, so a run files nothing into it and leaves it as it was; the user presses Clear to be rid of it. The old test that such a script was judged and refilled is replaced by this one.

## Its eta

The eta is figured from this run alone (goal/G49.70, 2c103ef04; Andy: *"the gaps prediction can only be for the current run"*): none until the run's first script is done; then, at every step, the mean time of this run's finished scripts for each script still left, the running one counted by what is left of that mean, never below zero (processJob.progress, the fourth word, in milliseconds). The test runs one script that was never judged (a run of one: no eta ever seen) and a run of three scripts the stand-in answers at once (no eta before the first is done, then at least one, never below zero, at most 3 s for every script of the run).

## Its end is told (goal/G49.70)

A cgi job's own row stays running after its process is gone, so the page learns that a run is over only from the job's last word, state end (as processJob's end does for publishdata). The gaps job, which spoke through its own tell, never said it: its row stayed in progress for ever and the status tab never dropped it. The test runs the job over one script and reads the stream for the state end of the gaps job.
