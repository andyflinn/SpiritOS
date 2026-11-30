# spirit/element/search/bundle/entry/script.js

`spirit/run/spirit/element/search/bundle/entry/script.js` is the entry selector: a bundle's entries, picked or listed (goal/G41.14,
the branch selector; goal/G49.39, box v12: what a bundle holds is the `spirit.bundle.entry` branch's, one row per bundle and path,
so its search stands under the bundle's). Its test is `./script.js`.

Andy: *"wsl wins, and it is equivalent to what exists without the fucking numbers"*.

## Requirements

- A thin selector over its own list, `./list/script.js`, which it requires itself on a bare page (rule/26).
- It registers `spirit.element.search.bundle.entry.create(container, options)`, which appends its root to the container and
  answers it (goal/G41.19, box v23).
- Its root answers at once, of class `entry-selector`, with nothing chosen: `.value` `''`, `.row` `null`.
- Its list is drawn into its root, a dropdown by default, with `options.bundle` (`{ owner, label }`) and the placeholder handed
  on; `face: 'pane'` is the list itself, its columns (of `path` and `delete`) handed on.
- A pick sets `.value` to the entry's owner, label and path, newlines between, and `.row` to the entry `{ owner, label, path }`, no
  number, and says so with one bubbling `change`. A clear picks nothing.
- `refresh()` asks the list again; `destroy()` lets the list go and leaves its container empty.

## What its test must try to break

- A list not required by the selector itself, or a root not appended to its container.
- A bundle not handed to the list, or handed without its owner or label.
- A number in its value or its row.
- A pick said without a bubbling change, or a clear that leaves a value.
- A destroy that keeps its list or its root.
