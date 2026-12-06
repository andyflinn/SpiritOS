# spirit/type/object/relayFace/test/script.js

The tests of spirit/type/object/relayFace/script.js (goal/G49.52, box v19): the type holds its members and is judged by the one argument check, spirit.checkArgs.

- The script exists and loads, with members, defaultValue and ruleDescription.
- Its defaultValue and a good value pass the check.
- A member of the wrong type is refused, naming it.
- A missing member is refused, and so is a member the type does not name.
- What is no object (null, a list, a string, a number) is refused.
