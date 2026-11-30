# spirit/element/search/bundle/detail/script.js

`spirit/run/spirit/element/search/bundle/detail/script.js` is one bundle's entries, edited: what a closable tab holds when the
bundle selector's pane opens a bundle (goal/G41.32, G41.14). Since goal/G49.39 (box v12: *"a bundle is known by owner and label"*,
*"an entry is known by bundle and one path"*, *"branch picker = file selector filtered to branch folders + verb dropdown"*) no
number names a bundle or an entry. Its test is `./script.js`.

## Requirements

- It loads what it uses itself (rule/26): the branch picker (`spirit/element/search/branch/script.js`), the entry search
  (`spirit/element/search/bundle/entry/script.js`), `spirit/element/rowForm/script.js` and `spirit/element/armingButton/script.js`.
- It registers `spirit.element.search.bundle.detail.create(container, { owner, label, gone })` and no page of its own.
- Its list is the entry search, a pane on that bundle (`{ owner, label }`), columns `path` and `delete`.
- **The add form** is one rowForm (goal/G41.27), ➕ and Add, its span holding the one branch picker (*"choose a branch…"*); its Add
  is the rowForm's press (goal/G47.1, Q20), so the press settles only once the node has answered.
  - Add with no branch chosen asks nothing and says to choose a branch first.
  - Add asks `spirit.bundle.entry.add({ owner, label, path })` and nothing else; a branch and a verb are one path, the branch, a
    dot and the verb. An answered add searches the list again; the entry heard on the stream is said added; a refusal is said in
    the node's words.
- **Its Delete row** at the bottom (goal/G41.32): a rowForm, ❌, *"Delete <label> bundle and entries"*, an armingButton whose second
  press asks `spirit.bundle.delete({ owner, label })` and nothing else. It closes nothing on the answer; it says `gone` once it
  hears its own bundle (owner and label) deleted, never for another bundle, the same label under another owner, or its own row
  heard again.
- **A bundle not the node's is shown only** (goal/G41.32): no form, its entries listed by path with no Delete.
- `create` draws into its container and answers a `destroy`, which lets the picker and the list go and leaves the container empty.

## What its test must try to break

- A part counted on that the detail did not load itself.
- A number anywhere in what it asks.
- An add asked with no branch, or with anything but owner, label and path.
- A delete asked with anything but owner and label, or a close before the deletion is heard.
- A form or a Delete on a bundle that is not the node's.
- A destroy that leaves its parts or anything in its container.
