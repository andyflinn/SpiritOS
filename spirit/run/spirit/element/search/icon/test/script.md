# spirit/element/search/icon/script.js, what it offers

What the icon selector offers (goal/G43.11). Its test is `./script.js`.

Andy: *"run://spirit/iconSet.json IS the system set now."* The box: *"So the icon selector reads it too"*, and *"A page reads the file once"*.

Since goal/G43.32 it is a thin selector over its list (Andy: *"any search-unit has ONE list shared by popup and list modes."*):
its field and popup are `icon/list.js`'s dropdown. Asked of a real Chrome on a scratch node's page: the selector made there and opened.

## Requirements

- It reads `spirit/iconSet.json` through `spirit.required.spirit.fs.api.loadFile`, and nothing else.
- It offers the icons of that file and nothing else, up to the 128 rows a search shows (Andy, goal/G49.70); typing finds the others.
- A glyph it was told to exclude stays off it.
- A selector and two lists made together on a fresh page read the file once, and the selector offers as many of it.
- It draws no list of its own: its popup is the icons list's dropdown.
- A pick makes its value the glyph picked, with one bubbling `change`.

## What its test must try to break

- A selector left on the old path, offering the old file's icons.
- A selector that adds or drops a row of the file.
- A selector with a read of its own, or two reads started before the first answers.
- A selector with rows of its own beside the list's.
- A pick that leaves its value, or fires no change, or more than one.

A picked icon shows as the icon alone (Andy: *"the icon selector show the text? not the icon when it's selected?"*): the dropdown's field, after a pick, holds the glyph and the arrow, without the icon's name.
