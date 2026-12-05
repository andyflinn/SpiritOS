# spirit/element/search/provider/offer/list/script.js — its own test

The pairings: in a pane a list, with a form that adds one for the provider it is given; as a dropdown, one to pick.

- As a dropdown it offers the pairings; a pick is told to `pick`.
- `ofApi` and `provider` narrow what is offered, and the filter a mounter sets is not shown; each one it does not set is a
  dropdown of the user's.
- In a pane the Add form shows only for one provider's pairings; an add the node refuses says why.
- `destroy` empties its container.

## What its test must try to break

A set filter shown to the user; an unset one missing; a pairing offered outside the filter; an Add with no provider.

Asked of a scratch node and headless Chrome: two providers, one of them serving the chat api with one pairing.
