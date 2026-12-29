# spirit/peer/script.js — its own test

The peer branch: packets to peers, and acquiring one. The file is run as spirit.js runs the text `api {branch}` answers
(`loadInterface`: its text with `module` and `exports`, and on a page `window.spirit.requireScript`, which it asks for
its companion `spirit/peer/client/script.js` and nothing else; it is the only script that requires that companion),
every call checked by spirit.js's own check (`spirit.checkArgs`, its rules `spirit.ruleNames`).
The table the node mounts for the branch is the one the branch's node work, `spirit/peer/server/script.js`, hands it
(`verbs(node)`): the branches load themselves.

- It runs with nothing but `module` and `exports`, and exports its verbs, a list of names (the one place), and nothing
  else: it names no branch of its own (the node maps it).
- Through `spirit.requireScript`, as every caller gets it, its verbs are the table its `<verb>.json` files describe, one
  request per name it lists: one single place for every branch's verbs' request and reply validation.
- Every argument's rule is one of spirit.js's standard rules, `?` optional.
- **"Every verb the node mounts for this branch, each argument with its rule"** (its own header): it declares exactly
  the verbs the branch's node work, spirit/peer/server/script.js, hands the node for the branch; its node work hands each
  verb a handler and no request or reply of its own, those being its `<verb>.json`'s (the one place).
- `post` names the peer by its key and carries JSON text (spirit.type.string.json); `via`, `patienceMs` and `kind` may be left out.
- `acquire` names the key, with a label and an address it may be given.
- `acquire` takes no `via`: how a key arrived is not recorded; acquiring keeps the row.

## What its test must try to break

- A verb mounted and not declared, or declared and not mounted; an argument the handler reads left out, or one it never
  reads added.
- A rule that is no standard rule, so every call of the verb is refused.
- A `require` or a global the node's `loadInterface` does not hand it.
- `via` coming back on `acquire`.
