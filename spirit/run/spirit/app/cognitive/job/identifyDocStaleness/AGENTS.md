# identifyDocStaleness: Doc staleness, for agents

The first cognitive job (goal/G49.58, made a judgement in goal/G49.65): it judges a script's documentation against its test and its code, and files what the model finds as gaps.

- Its id is spirit.app.cognitive.job.identifyDocStaleness, its folder spirit/app/cognitive/job/identifyDocStaleness.
- It is a cgi app: the node starts its script once per call of its verbs. A one-shot job, its manifest says runArguments true: the app detail draws its element in the Run row, and the run row has a Cancel button while it runs.

## The shape, in order

1. A person or an agent presses Run on one script, or on none (all). A named script is always judged; with none, every script that has a `test/script.md` and whose judgement is absent or stale (its hash is no longer the hash of the three files) is.
2. For each script, one after the other, the cgi hands the agent the job file `cognitive/job/identifyDocStaleness.json` with three file names: @script, @test (its `test/script.js`) and @doc (its `test/script.md`). The agent reads them and fills the prompt. The prompt asks, per exported function, for the test and the spec line that cover it, and for the gaps the other way; it gives severity in five steps (0.1, 0.3, 0.5, 0.7, 0.9); it says the model writes no file and answers JSON text.
3. The agent picks a rated model by use probability and asks it. The answer comes back to the cgi's `complain` verb with a head: job, model, provider, mode, start time, execution time, tokens in and out.
4. `complain` reads the answer as JSON `{gaps: [{sentence, severity}]}`, severity 0 to 1; a sentence repeated is filed once, at the higher severity. An answer that is no valid JSON of that kind files nothing. A good one is filed as `documentationJudged`, `{hash, gaps}`, in the script's `test/script.json` (one per script, beside its test), the hash made by `judgedHash/script.js`: the sha256 of the whole script, its test and its spec, joined. The model writes no file; this app does.
5. `cognitiveRules` (spirit/testicle/test/any/cognitiveRules) reads that field and files rows under its own suite: one red per gap, `no spec`, `to be re-judged` (the hash differs), `judged, nothing wrong`. The engine leaves that suite out of the red count. The Cognitive tab of testicle lists each judged script, its gaps worst first, its hash and current or to be re-judged.
6. The job's progress line says: `asked with N bytes (script, test, spec)`, `answered by <model>, N tokens in, N out`, and in a batch `estimating`, then `about N min left` (bytes left times time per byte so far).

## What it does not do

- It writes no md file, changes no spec, and keeps only the last judgement of a script (the file is overwritten by the next run).
- The severities are the model's guess and do not rank gaps reliably; a gap found false cannot be marked yet.

## Its verbs

- `run`: the script it is given, or all (empty); answers {} at once. Its file: `run.json`.
- `complain`: what the agent's job.run calls back with the answer for one script; it checks the answer and writes the field. Its file: `complain.json`.

Its interface, script.js, declares each verb's arguments; each <verb>.json describes it and lists them the same.

## For agents

An agent reads this file and the verb files with fs.load, by their path. Which verbs an agent may call is the agent app's gate, not this file's (goal/G47.4).
