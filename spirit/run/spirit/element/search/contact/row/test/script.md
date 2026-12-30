# spirit/element/search/contact/row/script.js

One contact as a row element: `spirit.required.search.contact.row.create(row, options)` builds it through the shared
`row.create` (`spirit/element/row/script.js`). Its subject is a public key; it reads the node's contacts as the contact
branch's cache manager keeps them (`spirit/run/spirit/contact/client/script.js`, `spirit.required.spirit.data.contact.data`:
in `spirit.required.spirit.data` under the serving node, `<node>/contact/contacts/<key>`), requires the contact interface, which brings that data script
(`spirit.requireScript('spirit/contact/script.js')`), and repaints from it. The test loads it as a page does, the page's node known
(`spirit.nodeFacts.key`, `data.homeNode`).

## API

`create(row, options)`, options `{ open }`, row `{ key | publicKey, name, keep, mine, blocked, relay, present, url,
publicLabel }` → a row element `{ kind: 'contact', key, row, fields, actions, cells(), mount(hosts), apply(changes),
act(name, ctx), expandInfo(), destroy() }`, fields `presence, status, label, add, mark`.

## Requirements

- **Actions by what the row is**: a relay → `open` (its details by key); kept, mine or blocked → `open` (contact details
  by key), `block`, `unblock`, `remove` (`contact.block`, `contact.unblock`, `contact.forget`, by `publicKey`); anything
  else → `add` (`peer.acquire { publicKey, publicLabel }`). An action asks and paints nothing; an action the row does
  not offer asks nothing. **What the row is follows its flags**: a row added (its `keep` set on its contact row) loses
  its Add and offers what a kept row offers; a row that leaves the book offers Add again.
- **It loads what it uses**: loading, it requires `spirit/element/row/script.js` through `spirit.requireScript`; `open`
  first requires the one contact detail (`search/contact/detail.js`), for a person and a relay alike, then opens it, as a
  layer of the mounter's panel stack (`options.open`), handed `{ key, layer, relay }`: whether the row is a relay
  (the contact list knows the difference between contact types, and so does the detail panel), the layer's close and
  title, and no api (the details ask their verbs through the spirit object themselves).
- **Cells**: presence 🟢 present, 🔴 absent, ⚪ not known; status ❌ blocked over ⭐ mine, else blank; label
  the name, HTML-escaped; add an Add button only on a row neither in the book nor a relay; mark the glyph `options.mark(key)`
  answers, HTML-escaped, blank with none (the caller's mark, Chat's ⌛), repainted when the row is told `mark`.
- **Presence already known** in the contacts (`spirit.required.spirit.data.contact.data`) wins over the row's own `present` at create.
- **Dispatch**: one watch on the contacts (`spirit.required.spirit.data.contact.data.watch`); a write to a key repaints every live row of that key, only the fields
  whose values (or `from` values) changed. A destroyed row is no longer repainted.
- **Label editor**: normalizes and checks the name by `spirit.required.spirit.fieldRules` first; a refused name is answered
  `{ ok: false, error }` without asking; a good one asks `contact.label { publicKey, myLabel }`.
- **expandInfo**: a row in the book asks `contact.get { key }` once and keeps the answer; a row not in the book and a relay give
  `null` and ask nothing.

## What its test must try to break

Two rows of one key and one of another under one write; a flag that only the status draws from; a destroyed row; an
HTML name; a blank name; a relay that is also kept; acting a verb the row lacks; expanding twice; a row added while it is on the page, then taken out of the book.

## What the stream means for contacts

The contacts' translation is the contact branch's cache manager's (`spirit/contact/client/script.js`), which this
element gets through `spirit/contact/script.js`, the one script that requires it; there are no data.js scripts, and
row elements carry the listeners a subject needs. The manager registers one translation with `spirit.required.spirit.data.addTranslator` as it loads; the element requires no data
script. It writes only through `merge`, `seat` and `del`.

- **relay-presence**: for each key in `data.presence` whose value is an object, the row's `present` becomes
  `proof.present === true`, written only when it changes. A key the table spoke of and no longer names goes back to
  not known (`present: undefined`), its row kept. An entry that is not an object writes nothing.
- **peer-search**: `data.item` ({ key, label: JSON }) is seated into its row by key, merged over what is there. An
  update with no item seats nothing; a label that is not JSON seats nothing.
- **contact.rename** `{ key, caption }`: the row's `name` becomes the caption as text, every other field kept; a key
  with no row gets one.
- **shadow** (the one table): `data.row` with a `publicKey` is merged into its row by key; `data.row.gone: true`
  lets the row go.
- Any other job type leaves the contacts alone.

Its test must also try to break: The same presence twice (no second write), a dropped key, garbage entries and labels, a rename of an unknown key, and
a foreign job carrying contact-shaped data.

## The contact row offers no heldActions

Its test is the noHeld part of `./script.js`, beside the file whose code it reads, its comments left out.

No code references "admit" or "hold": the contact row holds no heldActions.

### Requirements

- The contact row (`spirit/element/search/contact/row/script.js`) has no `heldActions`, nothing held.
- The file is first shown read, its code still holding a line that is surely code, so a missing file or a stripper that ate the code is red, never a vacuous green.

## A relay's row on a face

Its test is the relayOnFace part of `./script.js`. A contact row follows its row: what it draws is `spirit/element/search/contact/row/script.js`'s, so it is judged
beside it. A real Chrome on a real face of the testicle-provided node, joined to the relay testicle provides, logged in. The suite
starts no node and no relay. The node leaves and forgets that relay before it joins and again after the suite, and the join and login
codes are read from the relay's mail counted from where it stood before the ask, as earlier suites leave mail on the same relay.

### Requirements

- **A relay's row in Contacts opens the relay, whichever came first**: the relay panel keeps its contents. The presence stream reaches a face before the search does, and a row follows its row, so its panel opens with its folds, never the person's page.
- The world: the node has a face, logged in, the browser holds the login, its relay is set faceable at home (`contact.faceable`; a face
  on a relay not faceable shows nothing), and the face's desktop is drawn with Contacts on it; a step that could not run is red, never skipped.
