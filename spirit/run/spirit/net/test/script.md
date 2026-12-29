# spirit/net/script.js — its own test

The net branch: a fetch the node makes for the page. The file is run as spirit.js runs the text `api {branch}` answers
(`loadInterface`: its text with `module` and `exports`, and on a page `window.spirit.requireScript`, which it asks for
its companion `spirit/net/client/script.js` and nothing else; it is the only script that requires that companion),
every call checked by spirit.js's own check (`spirit.checkArgs`, its rules `spirit.ruleNames`).
The table the node mounts is the one server's own, which loads the spirit.fs branch explicitly, then all trunk branches,
using the fs cache: `spirit/server/script.js`'s `loadFs` and `loadBranches`, run as the node boots through them, what it
mounts under `net` caught, and the node's own `loadBranches` call read from the server's text.

- It runs with nothing but `module` and `exports`, and exports its verbs, a list of names (the one place), and nothing
  else: it names no branch of its own (the node maps it).
- Through `spirit.requireScript`, as every caller gets it, its verbs are the table its `<verb>.json` files describe, one
  request per name it lists: one single place for every branch's verbs' request and reply validation.
- Every argument's rule is one of spirit.js's standard rules, `?` optional.
- **"Every verb the node mounts for this branch, each argument with its rule"** (its own header): it declares exactly
  the verbs the one server, spirit/server/script.js, mounts for the branch it finds in the fs cache; its node work hands
  each verb a handler and no request or reply of its own, those being its `<verb>.json`'s (the one place).
- `fetch` takes an http or https address and nothing else (`file:///` refused); its `method`, `headers`, `body`
  and `timeoutMs` may be left out, each of its kind when given.

## What its test must try to break

- A verb mounted and not declared, or declared and not mounted; an argument the handler reads left out, or one it never
  reads added.
- A rule that is no standard rule, so every call of the verb is refused.
- A `require` or a global the node's `loadInterface` does not hand it.
- `url` loosened to a text, so the node fetches what is no web address.
