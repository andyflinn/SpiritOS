# The cognitive rules module

goal/G49.65. Its test is `./script.js`; the module is `../script.js`, run by `spirit/testicle/run/none/script.js`.

Andy: *"a cognitive batch job can file a complaint"* (goal/G49.58), made a judgement in goal/G49.65: the job files its runs, `{runs: [{hash, head, gaps: [{sentence, severity, confidence, quote}]}]}`, newest first, in the field `documentationJudged` of `test/general/identifyDocStaleness/state.json` beside the script's test, and this module makes tests of it.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`. It applies to a script handed, never to none.
- Given a script, it reads the `documentationJudged` field of that state file only: not a `state.json` straight in `test/`, not the person's `test/script.json`, not the old shape (hash and gaps straight under the field), and files, under *"cognitive: "*, every row under its own suite, `spirit/testicle/test/any/cognitiveRules/script.js`:
  - a script with no `test/script.md`: one red, *"no spec"*;
  - a script never judged (no file, no field, no runs, or the old `staleDocumentation` text, which is no judgement): nothing;
  - a script judged whose runs hold none with the `judgedHash` of its script, its test and its spec: one red, *"to be re-judged"*, and none of its old gaps;
  - a script judged, its newest run with that hash holding no gaps: one green row, *"judged, nothing wrong"*;
  - a script judged with gaps: one red for each gap of its newest run with that hash, titled by its sentence, its severity the gap's severity times its confidence, to 2 decimals; a sentence repeated is filed once, with the entry of the higher severity.
- The hash is the one `spirit/app/cognitive/job/identifyDocStaleness/judgedHash/script.js` makes, the same function the job writes it with.
- It reads files and nothing else.

### What its test must try to break

A planted run: a script never judged, one with the old text, one with fields of another kind, one with a state file straight in `test/`, one with the field in the person's `script.json`, one in the old shape, one whose newest run does not match and an older does; one judged clean, one with two gaps, one with a repeated sentence; one whose script, test or spec changed after it was judged, one with a foreign hash; one without a spec; the gaps of one script never make another red.
