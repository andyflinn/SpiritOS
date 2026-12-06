# spirit/type/object/textMap/script.js, what its test asserts (goal/G49.52)

The type spirit.type.object.textMap: names to texts (job.run's values, net fetch's headers, the secrets of provider add and set).

- It loads, with defaultValue, isValid and ruleDescription; isValid answers true for the empty map and for names each with its text.
- It refuses a value that is no text (a number, a boolean, null, a list, an object) and what is no object.
- Its defaultValue is the empty map and passes its own isValid.
