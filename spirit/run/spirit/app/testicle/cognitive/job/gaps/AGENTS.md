# gaps, for agents

The first cognitive job (goal/G49.58, made a judgement in goal/G49.65): it judges a script's documentation against its test and its code, and files what the model finds as gaps.

- Its id is spirit.app.testicle.cognitive.job.gaps, its folder spirit/app/testicle/cognitive/job/gaps.
- It is a cgi app: the node starts its script once per call of its verbs. A one-shot job, its manifest says runArguments true: the app detail draws its element in the Run row, and the run row has a Cancel button while it runs.

## The shape, in order

1. A person or an agent presses Run on one script, or on none (all); nothing starts it by itself, since its model costs money (Andy: *"identifyGaps must never run automatically since it may affect the users "wallet""*). A named script is always judged; with none, the scripts testicle answers as due (`testicle.search` with `due`), payload after payload.
2. For each script, one after the other, the cgi hands the agent the job file `cognitive/job/gaps.json` with three file names: @script, @test (its `test/script.js`) and @doc (its `test/script.md`). The agent reads them and fills the prompt, which is the job file's own text.
3. The agent picks a rated model by use probability and asks it. The answer comes back to the cgi's `complain` verb with a head: job, model, provider, mode, start time, execution time, tokens in and out.
4. `complain` reads the answer as JSON `{gaps: [{sentence, severity, confidence, quote}]}`; a good one is filed as the root `cognitive` of the script's `test/script.json`, one object `{job, hash, head, gaps}` that each judgement replaces, only while testicle's scriptJson switch is on; a failure is noted in it as `attempt`. The model writes no file; this app does.
5. Every filed judgement (a failed one reports nothing, so the script stays due) is reported with `testicle.result`: the job file as the suite, one test title, passed only with no gap, severity the average of the top 3 severities of the gaps held. A suite that is a .json in a `cognitive/job` folder is cognitive: left out of testicle's red count, and shown in its Cognitive tab.
6. The job's progress line says: `asked with N bytes (script, test, spec)`, `answered by <model>, N tokens in, N out`, and in a batch `estimating`, then `about N min left` (bytes left times time per byte so far).

## What it does not do

- It writes no md file and changes no spec.
- The severities and confidences are the model's guess; a gap found false cannot be marked yet.

## Its verbs

- `run`: the script it is given, or all (empty); answers {} at once. Its file: `run.json`.
- `complain`: what the agent's job.run calls back with the answer for one script; it checks the answer and writes the field. Its file: `complain.json`.

Its interface, script.js, declares each verb's arguments; each <verb>.json describes it and lists them the same.

## For agents

An agent reads this file and the verb files with fs.load, by their path. Which verbs an agent may call is the agent app's gate, not this file's (goal/G47.4).
