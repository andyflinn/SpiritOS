# spirit/app/chat/element/contactLabel/script.js

The contact label: a contact's name by key, as a shell element (`spirit.app.chat.element.contactLabel`, chat's own element, goal/G49.33). What it shows
is the node's caption for the key, never a rule of its own.

## API

`contactLabel.create(container, { key, caption?, editable?, className? })` → a `span.contact-label`
(`contact-label-editable` in mode 2, the caller's class added), holding `span.contact-label-text` and
`span.contact-label-error`, appended to the container (box v23: *"every element gets a container and appends
itself"*). `createContactLabel` is no more.

## Requirements

- **One name per key for the page**: a caption given or answered is known to every later label of that key. With no
  caption it asks `contact.get { key }`, one ask per key however many labels wait, and shows blank (never the key)
  until answered. No name in the answer, or a failed ask, shows the key; such a key is asked again by the next label.
- **Renames, both modes**: a `contact.rename` event on document with `detail { key, caption }` redraws every label of
  that key and is known to later ones; a detail without a text caption is ignored. A label that was on the page and
  left it removes its listener at the next rename; one never placed keeps listening.
- **Mode 1** (display): no click.
- **Mode 2** (editable): a click opens one `input.contact-label-input` holding the caption, before the error span,
  the text hidden; Escape closes it. Enter saves: an empty name asks nothing; a name the label type (`spirit/type/string/label/script.js`, `isValid`)
  refuses is said in the error span and not asked; otherwise `contact.label { publicKey, myLabel }` with the name
  trimmed. The answer's caption (or the name typed, if it has none) is drawn and known, the input closed, the error
  cleared; a refusal is said and the old name kept.

## What its test must try to break

The old factory still registered; a label not appended to its container; Two labels of one key before the answer; a key the book cannot name; a failing ask; a rename of another key or with a
non-text caption; a label that left the page; double clicks; blank, too long and refused names; an answer with no
caption.

## Loads wait, and say when they fail (goal/G49.75)

- The label keeps no loaded script of its own: the label type, the field input and the contact branch are asked of spirit.requireScript where they are used, and used when it hands them over.
- A name the rule refuses is refused even while the label type is still loading: nothing is asked of the node before it lands, and its refusal is said after.
- When the label type cannot be loaded, the label says `spirit/type/string/label/script.js could not be loaded: <reason>` in its error span and asks nothing.
