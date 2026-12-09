# The cognitive rules module

goal/G49.65. Its test is `./script.js`; the module is `../script.js`, run by `spirit/testicle/run/none/script.js`.

Andy: *"a cognitive batch job can file a complaint"* (goal/G49.58), made a judgement in goal/G49.65: the job files `{hash, gaps: [{sentence, severity}]}` in the field `documentationJudged` of a script's `test/script.json`, and this module makes tests of it.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`. It applies to a script handed, never to none.
- Given a script, it reads the `documentationJudged` field of the `test/script.json` beside its `test/script.md` and test `script.js`, never one beside the production script itself, and files, under *"cognitive: "*:
  - a script with no `test/script.md`: one red, *"no spec"*;
  - a script never judged (no file, no field, or the old `staleDocumentation` text, which is no judgement): nothing;
  - a script judged whose filed hash is not the `judgedHash` of its script, its test and its spec: one red, *"to be re-judged"*, and none of its old gaps;
  - a script judged with no gaps: one green row, *"judged, nothing wrong"*;
  - a script judged with gaps: one red for each gap, titled by its sentence, its severity the gap's; a sentence repeated is filed once, at the higher severity.
- The hash is the one `spirit/app/cognitive/job/identifyDocStaleness/judgedHash/script.js` makes, the same function the job writes it with.
- It reads files and nothing else.

### What its test must try to break

A planted run: a script never judged, one with the old text, one with fields of another kind, one with a `script.json` beside the script; one judged clean, one with two gaps, one with a repeated sentence; one whose script, test or spec changed after it was judged, one with a foreign hash; one without a spec; the gaps of one script never make another red.
