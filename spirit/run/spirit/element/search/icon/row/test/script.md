# spirit/element/search/icon/row/script.js — its own test

One icon as a row element: its fields the glyph and the keywords it
is found by. Owed since the rule *"every production script has its own test"* (goal/G47.1, box v72). The browser file runs
in node on a bare window; the shared row element and the icon element are stand-ins.

- It stands at `spirit.required.spirit.element.search.icon.row` with a `create`, and loads the shared row element
  and the icon element itself (goal/G41.3, G41.23).
- `create(row)`: kind `icon`, keyed by its glyph (its key when it has no glyph), no actions; fields `glyph` and
  `keywords`; no keywords is none; rows share one index.
- The keywords drawn joined by a comma, escaped.
- The glyph: plain text, escaped, while the icon element has not loaded; the icon element's markup once it is in
 .

## What its test must try to break

The icon element bypassed once it is loaded; a row keyed by something other than its glyph; a glyph drawn as markup.
