# spirit/contact/script.js — its own test

The contact branch: the node's book of peers, people and relays in one table. The file is run as spirit.js runs the text `api {branch}` answers (`loadInterface`: its text with
`module` and `exports`, and on a page `window.spirit.requireScript`, which it asks for its companion `spirit/contact/client/script.js` and nothing else: the branch's script requires its companion client, and is the only script to require it), every call checked by spirit.js's own check (`spirit.checkArgs`, its rules `spirit.ruleNames`).
The table the node mounts is the one server's own (the server loads the spirit.fs branch explicitly, then all trunk branches, using the fs cache): `spirit/server/script.js`'s `loadFs` and `loadBranches`, run as the node boots through them, what they mount under `spirit.contact` and hand its check caught, and that the node hands its root and its branch node to `loadBranches`, and its check sets each verb's request from the branch's script, read from the server's text.

- It runs with nothing but `module` and `exports`, and exports its verbs, a list of names (the one place), and nothing else: it names
  no branch of its own (the node maps it).
- Through `spirit.requireScript`, as every caller gets it, its verbs are the table its `<verb>.json` files describe, one request per
  name it lists: one single place for every branch's verb request and reply validation.
- Every argument's rule is one of spirit.js's standard rules, `?` optional.
- **"Every verb the node mounts for this branch, each argument with its rule"** (its own header): it declares exactly
  the verbs the one server mounts for the branch it finds in the fs cache; each verb's arguments are this script's own, handed to the
  node's check, which sets each verb's request to them and checks every call against them before its handler.
- **The one table**: `search` takes a filter per flag, `keep`, `mine`, `relay`, `seated` and
  `blocked`, each true or false and never `'yes'`: flags are booleans.
- `get` names the contact by its key; `block`, `unblock`, `accept`, `label` and `forget` by its `publicKey`;
  `label`'s `myLabel` is needed and passes the name rule.
- **faceable**: 😏 is the row field faceable, set by the verb contact.faceable {key, faceable}; `faceable` takes a key and
  `true` or `false`; there is no `own`.

## What its test must try to break

- A verb mounted and not declared, or declared and not mounted; an argument the handler reads left out, or one it never
  reads added.
- A rule that is no standard rule, so every call of the verb is refused.
- A `require` or a global the node's `loadInterface` does not hand it.
- A flag that takes `true`, or `own` taking a flag instead of true or false.
