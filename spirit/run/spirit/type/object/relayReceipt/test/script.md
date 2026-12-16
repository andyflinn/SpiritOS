# spirit/type/object/relayReceipt/script.js

The type spirit.type.object.relayReceipt (goal/G49.70, Andy: no duplicate types): what a relay answers a packet posted to it, the answer of spirit.relay.post and of every verb of the relay's own (card, claim, join, join.confirm, face, search, rename, remove.peer, invite, revoke, config, debug, monitor, relay.label). from, text and sig come only when the answer is carried back on the post.

## Requirements

- It is a type script.js: `defaultValue()`, `ruleDescription()` and `isValid(v)`, which answers true or throws; its members are judged by the one argument check, spirit.checkArgs.
- Its members: `status` "spirit/type/number/integer/script.js"; `hash` "spirit/type/string/hex/script.js"; `grantedMs` "spirit/type/number/integer/script.js?"; `from` "spirit/type/string/IDNew/script.js?"; `text` "spirit/type/string/fileContent/script.js?"; `sig` "spirit/type/string/signature/script.js?".
- A value missing any of status, hash is refused.
- grantedMs, from, text, sig may be left out.
- A member it does not name is refused, and so is what is no object.
- Its defaultValue passes its own check.

## Its test

`./script.js`: it loads the type as the node loads it, checks its members, its default, a value holding every member, each required member left out, each optional member left out, a member it does not name, values that are no object, and each member given a value its type refuses.
