# spirit/element/mdViewer/script.js — its own test

The element of goal/G49.62 (box v5, step 4 and 5): Andy, *"a standard element spirit.element.mdViewer to wrap it"* (markdown-it), made so md
files look as pretty as VS Code's preview (goal/G49.59). It is asked of a real browser: a scratch node and a Chrome page on its face, which loads
markdown-it by its own script tag.

- `create(container, { text })` answers `{ setText(text), destroy() }`.
- It draws a heading, a list, a table, a quote, a link and a code block as such, in a style sheet of its own.
- A code block is coloured by the CodeMirror mode of its language.
- Raw html in the text is shown as text, never run (markdown-it's default): no tag of it is made and no script runs.
- It takes all the room its container gives (Andy, goal/G49.60: *"the MD-viewer ... should always take up all remaining space"*): however short its text, its box reaches the bottom and the right edge of a row container and of a column container, within 2 px.
- `setText` replaces what is shown; `destroy` empties the container.

## What its test must try to break

Raw html drawn as real tags (a `<b>`, an `<img onerror>`, a `<script>`); a table drawn as a paragraph; a code block drawn plain; `setText` adding to
what was there; `destroy` leaving the box filled.
