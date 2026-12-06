# spirit/element/search/provider/script.js — its own test

The provider search, over its list.

- `create(container, options)` puts its root in the container and answers it; with no face it is a dropdown, closed, its
  `value` empty and its `row` none.
- `ofApi`, set by the mounter and unseen, offers only the providers that serve that api.
- A pick sets `value` to the provider's id and `row` to its row, with one change on the root.
- `face: 'pane'` is the providers' list with its Add form.
- `destroy` takes it out of its container.

## What its test must try to break

A provider that does not serve the api offered; a pick that hands no id; two changes for one pick; a root left behind.

Asked of a scratch node and headless Chrome: two providers, one of them serving the chat api with one pairing.

- The mark (goal/G49.54): the element depends on nothing of agent; a mounter may hand it one function, mark(row), the words of a mark for a provider row, shown in a column of its own in the pane; with none given the pane shows no mark.
