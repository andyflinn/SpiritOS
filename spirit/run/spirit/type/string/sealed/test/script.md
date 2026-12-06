# spirit/type/string/sealed/script.js, what its test asserts (goal/G49.52)

The type spirit.type.string.sealed: relay faceCall's request, bytes sealed for the face that the relay passes on and does not read, so a text.

- It loads, with defaultValue, isValid and ruleDescription; isValid answers true for a text.
- It refuses what is no string and the empty string; its defaultValue passes its own isValid.
