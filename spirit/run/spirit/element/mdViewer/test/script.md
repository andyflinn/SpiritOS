# spirit/element/mdViewer/script.js

The tests of `spirit/element/mdViewer/script.js`, the markdown viewer (goal/G49.62, the box "Vendor markdown-it and the mdViewer element"). A real Chrome page on a scratch node; face.html loads markdown-it, the element is mounted in a box of that page and what it draws is read back.

- A scratch node comes up; a Chrome page opens on it and `window.markdownit` is the library face.html loaded.
- Mounted on a heading, a list, a table, a link and a quote, the box holds an h1, a ul, a table, an a and a blockquote.
- A link opens in a new page and keeps no hold on this one (target _blank, rel noopener).
- Raw html in the text is shown as text and never run: no script, no b element, the characters are there.
- A link that is no web link is not made one: `javascript:` stays text.
- `setText` shows other text in the same box; the old page is gone.
- A fenced js block is drawn by the CodeMirror element in read mode, inside `.md-code`; a fenced block of a language CodeMirror does not know stays a plain pre.
- `destroy` takes the box out of its container.
- The vendored library stands where face.html loads it with its licence, and the sheet is where face.html links it.
