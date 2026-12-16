# spirit/app/provider/element/script.js — its own test

The Providers app: a wrapper that mounts the provider search as a pane, handing it its stack's open.

- `create(container, { open })` draws the providers with their Add form.
- A provider pressed is opened through the `open` it was handed.
- `destroy` takes what it drew away.

## What its test must try to break

A dropdown for a pane; an open not handed on; content left after destroy.

Asked of the node and the Chrome its run provides (goal/G49.70), the providers and pairing it adds removed after and the default pairing given back: two providers, one of them serving the chat api with one pairing.

## As its owner uses it

On the node and the Chrome its run provides (goal/G49.70), what it adds removed after.

- The list shows each provider's label and url; a press on a row opens its detail.
- Wherever an icon is given, it is picked with the icon picker.
- The detail shows that a key is set and never the key; going through the field without typing keeps it; a typed key is
  saved and the field emptied; removing it takes two presses.
- A field changed and left is saved, a pairing's too.
- The detail lists the provider's pairings.
- No model, price or total is shown on any of these screens.
- Deleting a provider takes two presses; refused while pairings name it, and the page says so.

Its test must try to break, besides:

- A key shown, or lost by tabbing; one press that removes.
