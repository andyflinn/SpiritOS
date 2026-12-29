# spirit/element/search/icon/list/script.js, the one file it reads

The icons list and the file behind it. Its test is `./script.js`.

`spirit/iconSet.json` is the system set. A read that is refused is not kept, so a face whose relay is set faceable later can read it then. The set is the fs branch's, and followed, not a constant: the list requires the fs interface so that it can listen to changes in the file it loads for its icon list. The set is kept in the fs branch's cache (`spirit.required.spirit.data.fs.data.icons`), the list draws that branch, and each list watches the fs tree, reading the file again when its row changes, and the fs tree for it coming back after a reconnect.

Its own suite checks the file and the source; everything asked of a real Chrome on the provided node's page and on a real face through a real relay runs in spirit/testicle/restart, since the node is stopped and started there with the page open. The node holds an Icons app file of its own, with a glyph the set does not have.

## Requirements

- `spirit/iconSet.json` is in git, each glyph with its keywords.
- The list and the row element do not name the Icons app's file, comments included.
- The list reads `spirit/iconSet.json` through `spirit.required.spirit.fs.api.loadFile`, and nothing else: no "own, else system". It finds the file's last icon, and not the Icons app's own.
- The list watches the file's row in the fs branch's cache, and the fs tree for it coming back after a reconnect.
- The rows stay after the stream connects, and after the node is gone and back with the page open, on the one load.
- A second list on the page has them, and the page has read the file once; after the node is gone and back it is not
  read again: a reconnect forgets nothing, so the page keeps the set.
- A changed file reaches an open page, on the same load; put back, the glyph it added goes.
- A face on a relay not faceable gets nothing: its page reads no set file. Once its relay is
  faceable, a fresh face page has the set, and the faces there read the file once.

## What its test must try to break

- A list still reading the Icons app's file first, or falling back to anything.
- Rows kept where a connect wipes them: they paint, then go. A wipe depends on timing, so the node is stopped and started with the page open.
- A list reading once per list, or reading again on a reconnect.
- A changed file the open page does not take; a glyph left after the file dropped it.
- A wrapper put on a branch before it binds (a branch binds when first called), which the bound branch then
  calls as its own verb for ever, freezing the page: the test binds the fs branch before it counts its reads.

- A refusal kept as an empty set.
- A reader left on the old path, or the old file left in place.
