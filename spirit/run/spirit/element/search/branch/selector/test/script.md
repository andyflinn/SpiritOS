# spirit/element/search/branch/selector/script.js

The branch selector (goal/G41.14): a branch of an api tree, and a verb of it, side by side. It was `apiBranchSelector.js`,
renamed (Andy: *"apiBranchSelector.js will be RENAMED apiBranchSelector.js, which is the proper name for it."*), its
verb half kept (Andy: *"apiBranchSelector.js will use apiVerbSelector as part of itself, because the verb selector
NEEDs the branch selector to have any meaning at all."*). Since goal/G43.18 it is in `spirit/element/search/branch/selector/script.js`; since goal/G43.32 the api search's selector, its branch half the branch list, `search/branch/list`, and its verb half `search/branch/verb`. Its test is `./script.js`.

## Requirements

- `spirit/element/search/branch/selector/script.js` is there and the old apiBranchSelector file of spirit/element is not; the rename leaves no copy.
- It registers `spirit.required.spirit.element.search.api.create(container, options)`, and `createApiBranchSelector` and
  `createApiBranchSelector` no more. The control is appended to the container and answered (box v23: *"every element
  gets a container and appends itself"*).
- Nothing of `shellCreateListSearch` (goal/G40.8).
- It is built from its two halves: the branch dropdown, the app-server selector in the same file, and the verb selector,
  `spirit/element/search/branch/verb/script.js`, which it loads itself (rule/26). Two probabilitySearch dropdowns. Its halves
  require the node branch's interface, `spirit/script.js` since goal/G49.23, which brings the api tree's data.js, and no data script
  themselves (goal/G47.1: only an api.js requires its companion data.js).
- Its branches are the tree's; one that did not answer is left out. `options.all` is what the branch half reads
  unchosen.
- Its root carries `branch`, `verb` and `value`:
  - nothing chosen: all three `''`, the verb half hidden;
  - a branch picked: `branch` is it, `verb` `''`, `value` the branch; the verb half shows that branch's verbs, DEBUG among
    them (goal/G49.25; Andy: *"the only thing i'd hard-code protect from is ownership change"*, *"they go now"*) (DEPENDENCIES is gone, goal/G41.24);
  - a verb picked: `verb` is it, `value` is `branch.verb`;
  - All Verbs: `verb` `''`, `value` the branch again;
  - another branch clears the verb and lists its own verbs.
- Every change fires one `change`.
- Given `face: 'pane'` (box v123: every search has both faces), it is the branch list alone as a pane, filling the box it is
  given, a row pressed opening its branch's verbs; no verb half. `branch` and `value` are the branch pressed, with one
  `change`; destroyed, it leaves its box.
- `root.load(fn)` lists another party's tree, clears the choice and hides the verb half. Deferred with introSpector and
  still red (the box: *"the only exception is introspector, deferred for network-scope design reasons."*): its red says so.

## What its test must try to break

- The old file left beside the new one, or the old factory still registered.
- A control not appended to its container.
- A part counted on that it did not load itself.
- The verb half shown before a branch is chosen, or a verb kept across branches.
- DEBUG left out of a branch's verbs.
- A wrong value after a branch pick, a verb pick, or All Verbs.
- load leaving the old choice.
