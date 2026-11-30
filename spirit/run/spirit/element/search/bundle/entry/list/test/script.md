# spirit/element/search/bundle/entry/list/script.js

`spirit/run/spirit/element/search/bundle/entry/list/script.js` is the entry list (goal/G41.14, the branch list; goal/G49.39, box
v12): a bundle's entries, each a bundle and one path, a pane in the bundle's detail, a dropdown where one is picked. Its test is
`./script.js`.

Andy: *"ANY REFERENCE TO A BRANCH OTHER THAN BY spirit-path is absolutely and profoundly IDIOTIC"*, *"wsl wins, and it is
equivalent to what exists without the fucking numbers"*.

## Requirements

- It loads what it uses itself (rule/26): `spirit/element/search/script.js`, its row element
  (`spirit/element/search/bundle/entry/row/script.js`), the branch picker (`spirit/element/search/branch/script.js`) and the entry
  branch's interface, `spirit/bundle/entry/script.js`, which brings its client; no client script asked by itself.
- It registers `spirit.element.search.bundle.entry.list.create(host, opts)`, answering `{ list, refresh(), destroy() }`, and draws
  one probabilitySearch inside `host`, filled as soon as it is drawn.
- Its data is a handle on the entry branch's rows as its client keeps them (goal/G49.23).
- Its search asks `spirit.bundle.entry.search({ text, owner, label, path? })`: the text trimmed, the bundle's owner and label, the
  picker's path when one is chosen, no number; it answers as a reply `{ items, more }`.
- `opts.columns` names the row's fields, of `path` and `delete`; each row is an entry row of that entry; a picked entry is shown
  as its path. It hands its search no `matched()`.
- Its bundle filter keeps the bundle's own entries and no other bundle's.
- **The branch picker** is its one selector, in the search's 🪣 row (goal/G41.26), no filter row of its own: it narrows to the
  chosen branch and the paths below it (`spirit.fs` keeps `spirit.fs` and `spirit.fs.read`, not `spirit.fsx`), passes every row
  when none is chosen, and a choice searches again.
- `refresh()` and `destroy()` reach the search element; destroy takes the picker with it and leaves `host` empty.

## What its test must try to break

- A part counted on that the list did not load itself.
- A search asked anywhere but `spirit.bundle.entry.search`, without the bundle, or with a number.
- Another bundle's entry kept by the bundle filter.
- A picker that keeps a path beside the chosen one, or hides a row when none is chosen.
- A destroy that leaves the picker or anything in `host`.
