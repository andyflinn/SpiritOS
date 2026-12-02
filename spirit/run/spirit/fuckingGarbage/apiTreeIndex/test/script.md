# spirit/fuckingGarbage/apiTreeIndex/script.js — its own test

The owner's api tree, read for choosing: the tree the verb api answers on `/spirit` (goal/G30.6), one branch per
server, `{ ok: false, ... }` for one that did not answer (Andy: *"that server will not be part of the apiTree"*). No DOM,
so the deciding is asserted in node; dual target, so it is loaded once more in a window of its own. Owed since the rule
*"every production script has its own test"* (goal/G47.1, box v72).

- `servers` (apiAuth/G1.8): the server names, sorted; a server that did not answer, or a branch that is a string, an
  array or null, is no server; no tree, an array or a string is none.
- `verbs` (apiAuth/G1.9): one server's verbs, sorted, `DEBUG` among them as any other: no verb is hard-coded the owner's
  (goal/G49.25, superseding apiAuth's "DEBUG/... are owner only"; Andy: *"the only thing i'd hard-code protect from is ownership
  change, and the node has no verbs for that..."*, *"they go now"*); an unknown or broken server has none.
- `serves` (apiAuth/G1.6): a server that answered, and a verb among its verbs, `fs.DEBUG` too, are served; a missing verb, a
  server gone or broken, and no path are not. It only reports: the tree is unchanged after asking (Andy: *"we defer
  pruning to be triggered by the owners auth app"*).
- In a page, with no `require`: `window.spirit.required.spirit.client.apiTreeIndex`, the same three.

## What its test must try to break

A broken server listed; DEBUG held back from the verbs; any verb of a live server served; an unsorted list; the
page load reaching for `require`.
