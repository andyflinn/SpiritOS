# spirit/type/object/modelSetAsk/script.js

The request type of spirit.app.agent.model.set (goal/G49.70, Andy: *"EVERY REQUEST FORMAT IS IDENTIFIED BY A spirit type"*, and no redundant types): what that verb asks for, as one type.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `id` "spirit/type/string/IDNew/script.js"; `icon` "spirit/type/string/glyph/script.js?"; `label` "spirit/type/string/description/script.js?"; `offer` "spirit/type/string/IDNew/script.js?"; `capabilities` "spirit/type/string/json/script.js?"; `task` "spirit/type/string/descriptionSelect/script.js?"; `useProbability` "spirit/type/number/probability/script.js?".
- A value missing any of id is refused.
- icon, label, offer, capabilities, task, useProbability may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, the optional members left out, a member it does not name, values that are no object, and each member that some value breaks given such a value.
