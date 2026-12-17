# spirit/type/object/modelRow/script.js

The type spirit.type.object.modelRow (goal/G49.70, Andy: *"EVERY REPLY FORMAT IS IDENTIFIED BY A spirit type"*, *"FIX THAT MISERABLE STATE OF AFFAIRS WHERE NOT EVERY FUCKING VERB ASSERTS ITS REQUEST AND REPLY spirit.types"*): a row of the agent's model table, without its private keys. It is the reply of `app/agent/model.get.json`.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `id` "spirit/type/string/IDNew/script.js"; `sealPublicKey` "spirit/type/string/fileContent/script.js"; `icon` "spirit/type/string/glyphSelect/script.js"; `label` "spirit/type/string/descriptionSelect/script.js"; `offer` "spirit/type/string/IDNewSelect/script.js"; `capabilities` ["spirit/type/string/fileContent/script.js"]; `task` "spirit/type/string/fileContent/script.js"; `offerIcon` "spirit/type/string/glyphSelect/script.js"; `useProbability` "spirit/type/number/probability/script.js".
- A value missing any of id, sealPublicKey, icon, label, offer, capabilities, task, offerIcon, useProbability is refused.

- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, what is no object, and each member given a value its type refuses.
