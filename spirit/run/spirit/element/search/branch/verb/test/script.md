# spirit/element/search/branch/verb/script.js

The verb dropdown (goal/G41.5; Andy: "the Dropdowns for branch and verb MUST be new or updated shell elements for those
data types. including test folders."): one shell element, the verbs of one branch of an api tree. Since goal/G41.14
it is the verb half of the branch selector, `spirit/element/search/branch/selector/script.js`.

## Requirements

- A shell element of its own: it adds `create(container, options)` at `window.spirit.required.spirit.element.search.branch.verb`, and
  `createApiVerbSelector` no more. The control is appended to the container and answered (box v23: *"every element gets
  a container and appends itself"*).
- **Built on probabilitySearch**, as a dropdown (`face: 'dropdown'`); nothing of `shellCreateListSearch` (goal/G40.8).
- **It loads probabilitySearch itself**, through `spirit.requireScript` (goal/G41.3; rule/26): its test runs on a bare page.
- Its root carries `value`, the chosen verb. Its first option, at the top, reads `All Verbs`: a valid choice whose value is the
  empty string, every verb (Andy, goal/G41.14: *"the apiVerbSelector element MUST offer a (valid) \"All Verbs\" option at the
  top, which results in an empty string as \"value\""*).
- `root.show(tree, server)` lists that branch's verbs as its script.js names them, DEBUG among them
  (goal/G49.25; Andy: *"the only thing i'd hard-code protect from is ownership change"*, *"they go now"*)
  (DEPENDENCIES is gone, goal/G41.24), and shows the root; with no server it hides, lists nothing, and clears the choice.
- A pick sets `value` and fires a bubbling `change`.

- **This node's own verbs are the node branch's cache** (goal/G41.28; Andy, Q7: *"the branch, verb and app-server
  selectors draw from it"*): it requires the store, `spirit/client/script.js`, and each branch's own script.js, which hands out its verbs (goal/G49.41), and no data.js itself; its list is a view of `spirit.required.spirit.data.node.data.verbsBranch`,
  no rows of its own, and `show(tree, server)` narrows it to that branch's verbs, DEBUG among them.
- **Another party's tree** (`own: false`) is listed from that tree: introSpector's deferral (the box: *"the only
  exception is introspector, deferred for network-scope design reasons."*).

## What its test must try to break

- The file missing, or an old shell list made.
- The old factory still registered, or a control not appended to its container.
- DEBUG left out.
- The dropdown shown, or a verb kept, with no server.
- A pick that does not fire change, All Verbs among them.
- An All Verbs option that reads otherwise, or gives a value that is not empty.
