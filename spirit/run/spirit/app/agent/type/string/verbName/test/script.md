# spirit/app/agent/type/string/verbName/script.js, what its test asserts (goal/G49.52)

The type spirit.type.string.verbName: a verb said by its whole name, as job.run's callback.call does, at least two folders after spirit (the path type takes spirit alone).

- It loads, with defaultValue, isValid and ruleDescription; isValid answers true for a whole verb name.
- It refuses spirit alone and spirit.app, a name not starting with spirit, a slashed path, spaces, an empty part, a trailing dot, the empty string, what is no string, and a name over 1024 bytes.
- Its defaultValue passes its own isValid.
