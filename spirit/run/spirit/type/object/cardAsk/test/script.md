# spirit/type/object/cardAsk/script.js

The request type of spirit.relay.card, spirit.relay.claim, spirit.relay.config, spirit.relay.debug, spirit.relay.face, spirit.relay.invite, spirit.relay.join.confirm, spirit.relay.join, spirit.relay.monitor, spirit.relay.post, spirit.relay.relay.label, spirit.relay.remove.peer, spirit.relay.rename, spirit.relay.revoke, spirit.relay.search (goal/G49.70, Andy: *"EVERY REQUEST FORMAT IS IDENTIFIED BY A spirit type"*, and no redundant types): what those verbs ask for, as one type.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `from` "spirit/type/string/IDNew/script.js"; `to` "spirit/type/string/IDNew/script.js?"; `text` "spirit/type/string/fileContent/script.js"; `sig` "spirit/type/string/signature/script.js"; `budgetMs` "spirit/type/number/integer/script.js?".
- A value missing any of from, text, sig is refused.
- to, budgetMs may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, the optional members left out, a member it does not name, values that are no object, and each member that some value breaks given such a value.
