# spirit/element/search/provider/detail/script.js — its own test

One provider, edited.

- `create(host, { id, open, title, close })` shows the row's label and url, and tells `title` its icon and label.
- A field left with another text is saved.
- The key is write only: it says set or not set, a key typed is saved and the field emptied, and its removal takes two
  presses.
- A tick, off by default, saves `refuseMultipleRequests` on and off (goal/G49.49, box point 13).
- The key field is no password field: plain text shown as dots by style, autocomplete off, empty, so the browser
  neither stores nor fills it (goal/G49.49, box point 14).
- A delete the node refuses says why; a provider deleted calls `close`.
- `destroy` empties its host.

## What its test must try to break

A key shown; a change not saved; a refusal swallowed; a deleted row left open.

Asked of a scratch node and headless Chrome: two providers, one of them serving the chat api with one pairing.

- The plugin is a dropdown (goal/G49.54): none first, then each folder of spirit/provider/plugin by name; picking one saves the row's plugin, none takes it away.
