# spirit/type/string/scriptSelect/test/script.js

The tests of spirit/type/string/scriptSelect/script.js (goal/G49.58, step 5; Andy: "<type>Select.js requires <type>.js, when validating <type>Select.js FIRST checks for "", and returns true if the value is "", it otherwise it lets <type>.js handle the check").

- The script exists and loads.
- isValid answers true for "" and for a production script.
- isValid throws for a json file, a test script, a path leaving the run folder, a backslash path, a number and an object.
- Its description says empty for all, then the description of its sibling.
- Its face is its sibling's, the script selector that exists.
