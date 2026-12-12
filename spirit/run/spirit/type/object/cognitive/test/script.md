# spirit/type/object/cognitive/test/script.js

The test of `spirit/type/object/cognitive/script.js`, the `cognitive` root of a `test/script.json` (goal/G49.60, issue 15): the newest judgement, `{ job, hash, head, gaps: [ { sentence, severity, confidence, quote } ] }`.

- It loads; a judgement as the gaps job files it passes, with gaps or with none; the default value passes.
- A job, a hash, a head and a gaps list are each required.
- A gap needs a sentence (not empty), a severity and a confidence from 0 to 1, and a quote; one with a member it does not hold is refused; gaps that is no list is refused.
- The head is the head of an agent reply: the model, the provider, the mode and the time it took are required, a time that is a word is refused.
- A failed try is noted as `attempt` (script, at, state, by, and a why that may be left out), beside a judgement or alone when nothing was judged yet; an attempt missing a member or holding another is refused.
