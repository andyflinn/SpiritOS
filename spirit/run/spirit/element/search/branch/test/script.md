# spirit/element/search/branch/script.js

`spirit/run/spirit/element/search/branch/script.js` is the branch picker (goal/G49.39, box v12: *"branch picker = file selector
filtered to branch folders + verb dropdown"*), which takes the place of the api picker in grants and bundles. Andy: *"a file
selection filtered to "branch" folders selects a branch, and a verb-dropdown then optionally can limit the grant to a verb"*, and
*"ANY REFERENCE TO A BRANCH OTHER THAN BY spirit-path is absolutely and profoundly IDIOTIC"*. Its test is `./script.js`.

## Requirements

- It loads its two halves itself (rule/26): the file selector (`spirit/element/search/file/script.js`) and the verb dropdown
  (`spirit/element/search/branch/verb/script.js`).
- It registers `spirit.element.search.branch.create(container, options)`, which appends its root (class `branch-picker`) to the
  container and answers it, nothing chosen: `.branch`, `.verb` and `.value` `''`.
- Its branch half is the file selector as a dropdown, `options.placeholder` and `options.all` handed on, listing branch folders
  alone (a folder the node's file tree marks a branch, never a plain folder or a file), each shown by its spirit path.
- Picking a branch folder makes its spirit path `.branch` and `.value`, with no verb, and says so with one bubbling `change`; the
  verb half is then shown the node's verbs of that branch, the api tree kept once for it.
- A verb chosen makes `.value` the branch, a dot and the verb; All Verbs chosen again leaves the branch alone; another branch drops
  the verb; the same branch again says nothing; a cleared pick leaves nothing chosen.
- `destroy()` takes its root out of its container and lets both halves go.

## What its test must try to break

- A half not required by the picker itself.
- A plain folder or a file offered as a branch, or a branch shown by anything but its spirit path.
- A value that keeps a verb of another branch, or names a verb when none is chosen.
- A change not said, or said twice, or said when nothing changed.
- A destroy that keeps a half or its root.
