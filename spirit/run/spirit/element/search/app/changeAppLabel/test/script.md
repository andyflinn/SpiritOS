# spirit/element/search/app/changeAppLabel/script.js

One app's label, as a rowForm (goal/G43.15). Its test is `./script.js`, in a real Chrome on a scratch node's face page.

changeAppLabel and changeAppIcon are form elements of their own, so the Agent app's config panel on the right reuses them as they are, both above its debug part.

## Requirements

- `spirit.required.spirit.element.search.app.changeAppLabel.create(host, { key })`, loaded through `spirit.requireScript`, answers `{ destroy }`.
- One rowForm, as the detail draws it: ✏️, the word Label, a box holding the app's label, and a Change button.
- Change writes the box's label through the app branch's `labelApp`, and the app's row says it. Change is handed to the rowForm as `press`: pressed, it stays busy, disabled with its turning mark, while the node is asked.
- A label changed elsewhere shows in the box, with no reload.
- `destroy` empties its host.
