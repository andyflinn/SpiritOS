# spirit/element/search/provider/list/script.js — its own test

The providers: in a pane a list with a one-row form that adds one, as a dropdown one to pick.

- As a dropdown it offers the providers, picked ones told to `pick`.
- `ofApi` offers only the providers that serve that api; where none does it says there are none.
- In a pane it shows each provider's label and url under a form with Add; an add the node refuses says why.
- `destroy` empties its container.

## What its test must try to break

A provider offered that does not serve the api; a pick not told; a refusal swallowed; content left after destroy.

Asked of a scratch node and headless Chrome: two providers, one of them serving the chat api with one pairing.
