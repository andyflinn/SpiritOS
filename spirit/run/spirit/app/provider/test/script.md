# spirit/app/provider — its tests

The Providers app (goal/G49.47), a wrapper over `spirit/element/search/provider/`, as its owner uses it: on a scratch node,
in headless Chrome.

## Requirements

- The list shows each provider's label and url; a press on a row opens its detail.
- Wherever an icon is given, it is picked with the icon picker.
- The detail shows that a key is set and never the key; going through the field without typing keeps it; a typed key is
  saved and the field emptied; removing it takes two presses.
- A field changed and left is saved, a pairing's too.
- The detail lists the provider's pairings.
- No model, price or total is shown on any of these screens.
- Deleting a provider takes two presses; refused while pairings name it, and the page says so.

## What its test must try to break

- A key shown, or lost by tabbing; one press that removes.
