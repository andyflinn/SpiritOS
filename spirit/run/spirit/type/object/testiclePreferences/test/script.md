# spirit/type/object/testiclePreferences/test/script.js

The test of `spirit/type/object/testiclePreferences/script.js`, the one object of testicle's preferences (Andy, goal/G49.60: *"change the motherfucking preference verb to one fucking object (spirit.type.object.testiclePreferences) and you'll never again have to change the motherfucking verb"*).

- It loads, and its default passes its own check: `interactive` true, `scriptJson` false.
- Both members are booleans; anything else, a name it does not hold, and what is no object are refused.
- A new preference later is a new member here, never a new verb.

- `labsHeld` (goal/G49.60, box v50): a third boolean member, false by default; publishData sets it true while it measures, and testicle starts no run while it is true.
