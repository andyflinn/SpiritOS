# spirit/element/search/contact/list/script.js

The contacts list, a drop-in shell element: a pane in Contacts and Join, a dropdown in grants and introSpector. It is
a view of the node's contacts, the branch the contact branch's data.js keeps (`spirit.required.spirit.data.contact.data.branch`,
goal/G41.28), drawn by `probabilitySearch`, each row a contact row element (`spirit/element/search/contact/row/script.js`).

## API

`spirit.required.search.contact.list = { create(host, opts) -> { list, refresh(), destroy() }, filters }`; opts `open` (the mounter's panel stack, handed to each row), `face`, `placeholder`, `all`, `pick(row, key)`, `say(text)`, `onAdded(row)`, `empty`. It is
handed no api (goal/G43.24; Andy: *"every element that accesses ANY api must require them themselves"*): its search is
the probabilitySearch's own data source (`options.search`), and what it asks a peer goes through the spirit object.

## Requirements

- **show**: choices `all`, then `mine` (⭐ my puppets), `blocked` (❌), `relay` (relays), each only when a
  row of that kind is listed; buttons only when there is a kind; `all` or none passes every row, a kind only rows whose
  flag is exactly `true`.
- **network** (a toggle, last): a row with no flag (not kept, mine, blocked or a relay) shows only when on;
  every other row always.
- **named** (never a button): a row passes only with a name or as a relay; a bare presence is no row.
- **create** hands `probabilitySearch` `data: spirit.required.spirit.data.contact.data.branch`, these filters, columns presence, status, label, add, and
  refreshes once at once. Its search asks `contact.search { q }` with the text trimmed and answers `{ status: 200,
  body: { ok, items, more } }`, an empty answer an empty list. Rows are contact row elements by key; a row matches on name
  and public label.
- **Pressing a row**: kept → the element's `open`; any other → a card ask, `{ card: true }` in its packet envelope, through
  `spirit.peerPost` (goal/G43.24), which posts it with the node's `peer.post`, saying
  the card, or that a different key answered.
- **A row's Add**: a click on a `[data-action]` inside a row runs that element's action, says `added <label>`, calls
  `onAdded`, searches again. A click on no button or a row the list did not make does nothing.
- **The one table is the contact branch's cache** (goal/G41.28): the list subscribes to no stream of its own; a row
  the node's `shadow` job hands is in `spirit.required.spirit.data.contact.data`'s branch, the one the list hands its search.
- `refresh` and `destroy` are the search element's.
- **One contact list** (goal/G43.32; Andy: *"contact: there should be only 1 list, i didn't even know there where two...."*):
  what the contact picker drew as a list of its own, this list does. `opts.filters`, the caller's hidden filters, come after
  its own; `opts.statuses` adds a mark column, last, and `mark(key, status)` gives that row its glyph, the first status the
  default; `opts.details: null` makes a pane's press pick instead of opening the row.
- **Any ID table** (goal/G41.13, Andy, Q2): `opts.table` its verb's spirit path, `<branch>.<verb>` (goal/G49.45; was `loopback://api/<branch>/<verb>`), is searched through the spirit object
  at that branch and verb, `{ op: 'search', text }` (or `{ text }` for a search verb); `opts.key` and `opts.label` name the
  fields a row's ID and label are in. A table's rows are plain rows of their label, kind `id`: no contact filters, one
  column, nothing to open. Naming the contacts' own table is naming none.
- **It loads what it uses** (goal/G41.3): loading, it requires `spirit/element/search/contact/row/script.js` and `spirit/element/search/script.js`
  through `spirit.requireScript`, and the contact branch's interface (`spirit.requireScript('spirit/contact/script.js')`), and no data script (goal/G41.16): what the stream means for contacts is the contact branch's data.js's, which only its api.js requires (goal/G47.1).

## What its test must try to break

A flag that is truthy but not `true`; a row that is both kept and a relay; a null row; an empty search answer; a
card from the wrong key; stray clicks; a subscription of its own to the stream.

## The kind filters and Search Network (goal/G47.4)

Box: *"these search filters. - 👨‍👩‍👧‍👦 People - ⭐ Puppets - 📡 Relays - ❌ Blocked are mutualy exclusive, only one active at
the time. the all button must go."*, *"🔍 Search Network is a separate toggle, independent of the other filters"*.

- One filter of choices holds the kinds, so one is active at a time; its choices are 👨‍👩‍👧‍👦 People, ⭐ Puppets, 📡 Relays
  and ❌ Blocked, in that order, and no all. Box v28: People lets through a node and a node puppet, no relay and no
  blocked row ("nodes only, includes node-puppets, excludes relays and blocked"); Puppets a starred node and a starred
  relay, no plain node or relay ("starred/owned nodes or relays"); Relays a relay, no node; Blocked a blocked row, no node
  or relay.
- Box v29, *"The default is \"People\", when the app first opens."*: where the shared search starts the kind filter (its first
  choice for a list of choices, nothing for a function), it lets through what People does.
- The network toggle says 🔍 Search Network.
