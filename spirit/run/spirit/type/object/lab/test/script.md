# spirit/type/object/lab/test/script.js

The test of `spirit/type/object/lab/script.js`, the lab object: an array of slots, one per lab node testicle holds (goal/G49.60, issue 13).

- It loads; free and held slots pass, and so does the default value.
- A lab of `MAX_LAB_NODES` slots passes, and one more is refused.
- A slot holds six members, all required: `id` (a word, laba to labh: a word holds no digit, so the slots are lettered), `state` (free or held), `holder` (a string, empty when free), `port` (a count, 0 when none up), `folder` (a string), `since` (UTC milliseconds, 0 when free). A missing member, a wrong type, a state other than free or held, and an unnamed member are each refused.
- What is no array of slots is refused.
