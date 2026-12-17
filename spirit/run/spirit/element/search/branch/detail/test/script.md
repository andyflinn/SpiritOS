# spirit/element/search/branch/detail/script.js, one branch's verbs

The api search's detail (goal/G43.32; Andy: *"uniformity, in the search elements and their folders, contain list, row an
detail elements."*): what a branch is, read from its own script.js on this node. The branch list opens it under
itself in a pane when a row is pressed. Its test is `./script.js`: the browser file run in node on a bare window,
the branch's script.js answered as the node's loader hands it (no tree reader since goal/G49.41).

`spirit.required.spirit.element.search.branch.detail.create(host, { branch, tree })` -> `{ destroy() }`.

## Requirements

- It places itself at `spirit.required.spirit.element.search.branch.detail`, with a create, and loads the api tree
  reader itself.
- It lists each verb the branch serves, as its path (`branch.verb`), sorted, each with the fields its request takes.
- DEBUG is shown as any verb the branch serves, `fs.DEBUG`: the branch's script.js names every verb (goal/G49.25; Andy: *"the only thing i'd hard-code protect from is ownership change"*, *"they go now"*).
- A branch that did not answer, or a tree it was not handed, shows no verbs.
- It asks nothing and changes nothing: what it shows is the tree it is handed.
- What it paints is escaped.
- `destroy()` takes it out of its host; one destroyed before it drew draws nothing.
- It fills its host and scrolls its own body, so the panel's title bar above it stays (Q21: the panel itself never scrolls); judged by
  the browser rule module `spirit/testicle/test/browser/searchPageRules/script.js`.

## What its test must try to break

- A verb the branch serves left out (DEBUG).
- A call to the node for a tree it was already handed.
- Unescaped text.
- A detail left in its host after destroy, or drawn after it.
