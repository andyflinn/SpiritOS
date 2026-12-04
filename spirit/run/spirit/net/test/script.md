# spirit/net/script.js — its own test

The net branch: a fetch the node makes for the page. Owed since the rule *"every production script has its own test"* (goal/G47.1, box v72). The file is run as spirit.js runs the text `api {branch}` answers (`loadInterface`: its text with
`module` and `exports`, and on a page `window.spirit.requireScript`, which it asks for its companion `spirit/net/client/script.js` and nothing else: goal/G47.1, Andy's rule *"every api.js requires it's companion data.js, and is the only script to require that data.js"*), every call checked by spirit.js's own check (`spirit.checkArgs`, its rules `spirit.ruleNames`).
The table the node mounts is the one server's own (goal/G49.25, box v10: *"serveCommon will load the spirit.fs branch explicitly, then load all trunk branches, using the fs-cache"*): `spirit/server/script.js`'s `loadFs` and `loadBranches`, run as the node boots through them, what it mounts under `net` caught, and the node's own `loadBranches` call read from the server's text.

- It runs with nothing but `module` and `exports`, and exports its verbs, a list of names (goal/G49.42: the one place), and nothing else: it names
  no branch of its own (goal/G32.3: the node maps it).
- Through `spirit.requireScript`, as every caller gets it, its verbs are the table its `<verb>.json` files describe, one request per
  name it lists (goal/G49.42; Andy: *"ONE SINGLE PLACE FOR EVERY BRANCH VERBS REQUEST AND REPLY VALIDATION"*).
- Every argument's rule is one of spirit.js's standard rules, `?` optional.
- **"Every verb the node mounts for this branch, each argument with its rule"** (its own header): it declares exactly
  the verbs the one server, spirit/server/script.js, mounts for the branch it finds in the fs cache; its node work hands each verb a handler and no request or reply of its own, those being its `<verb>.json`'s (goal/G49.42, the one place).
- `fetch` takes an http or https address and nothing else (`file:///` refused); its `method`, `headers`, `body`
  and `timeoutMs` may be left out, each of its kind when given.

## What its test must try to break

- A verb mounted and not declared, or declared and not mounted; an argument the handler reads left out, or one it never
  reads added.
- A rule that is no standard rule, so every call of the verb is refused.
- A `require` or a global the node's `loadInterface` does not hand it.
- `url` loosened to a text, so the node fetches what is no web address.
