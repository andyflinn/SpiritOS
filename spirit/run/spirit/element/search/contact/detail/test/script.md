# spirit/element/search/contact/detail/script.js

One contact, as a panel: `window.spirit.required.search.contact.detail.create(box, { key, layer })` draws it, with no `open` of its own,
and it reads that row by `contact.get`. What it shows: the person's facts, My Label, and the buttons that decide about
them, Accept for a row not kept, Unblock for a blocked one, Block otherwise, and Forget for everybody.

Its two are-you-sure buttons are the shell element armingButton.

**What it needs, it requires itself**: every element that accesses any api requires it itself (fast if another element
already required it), so anybody can mount any element without knowing what it needs. Every verb it asks is
`branch.verb` on `spirit.readyPromise`, a refusal said with the node's status and words; it escapes with
`spirit.escapeHtml`. It is handed no api: `layer` is only the layer it is drawn in, `close()` and `setTitle(text)`, the
mounter's (`search/contact/row.js`). Mounted with its key alone it reads the row and draws it.

## Requirements

- **It knows the contact's type**, as the contact list does: told `relay: true`, or holding a relay's row in the contact
  branch's cache, it draws that relay's details (judged in its relay section below); a person's are the rest. It loads
  no `relayPanel.js`.

- **It loads armingButton itself**, through `spirit.requireScript('spirit/element/armingButton/script.js')`.
- **Nothing hand-rolled is left**: no armed flags of its own (`cdBlockArmed`, `cdForgetArmed`), no `data-armed` in its
  markup, no `armUntilElsewhere` of its own, no `armed` class. The element does all of it.
- **Block is an arming button** (`armingButton.attach` or `create`), handed no api: label `Block`, armed
  `Block — press again`. Its run asks `contact.block { publicKey }` for the row on screen. A blocked
  row offers Unblock instead, a plain button.
- **Forget is an arming button**, handed no api: label `Forget`, its armed words saying nothing of seats or
  relays. It only deletes the row from this node's contacts; it does not eject the contact from relays this node owns,
  which is another decision of another scope: with a relay this node owns in the world, its run posts nothing to any
  relay, asks `contact.forget { publicKey }`, and the page closes (`layer.close`).
- **A press on the drawn button asks nothing by itself**: what the second press does is the arming button's run, never
  a click handler of the page's own.
- **One armed at a time** is the element's.

- **😏 on a relay's contact detail, at home, two presses; none on a node's**: in the detail panel, for relays only, 😏
  enables face-related forms in the UI and full face capability for this node in the relay. It carries no signature:
  only the armingButton, with a precise statement of the risk. A node's detail draws no `#cd-faceable`, and, owned or
  not, no button to change its ownership (`#cd-own`). A seated relay's draws `#cd-faceable`, an armingButton, beside
  the words of what it gives: a face there can run programs and change files on this machine. Its second press sends
  `contact.faceable {key, faceable: true}`, on a faceable row `faceable: false`; a press alone sends nothing. A relay
  with no seat, and any row on a face (`window.spirit.transport`), draws no button.

## What its test must try to break

- An armed flag, `data-armed`, `armUntilElsewhere` or an api left in the file.
- Block or Forget drawn as a plain button, or with other wording.
- A run that asks for another key, or a Forget that removes a seat on any relay.
- Two presses on the drawn Block that block without the element.

## No peer counters

- A contact's detail shows no unanswered inbound, no inbound rate and no outbound rate, even for a row that still carries them.

## A relay

One relay, drawn by the one contact detail, which knows the difference between contact types. Its test is
the relay part of `./script.js`. `spirit.required.spirit.element.search.contact.detail.create(container, { key, layer, relay: true })`, a panel with no `open`
of its own. It reads that relay's row by contact.search and contact.get as it is drawn, and listens after
that: the relayRowStream section below. Its panels fold; the owner's panels (Memory and disc, Invites)
sit in one more fold, "Managing my relay".

Its four are-you-sure buttons are the shell element armingButton.

**What it needs, it requires itself**, as every element that accesses any api does: the node's verbs are `branch.verb`
on `spirit.readyPromise`; a post to the relay is `spirit.peerPost`, which puts its body in its packet envelope and posts
it through the node's `spirit.peer.post`, the relay's answer read out of its envelope; the panel encodes no packet of
its own. It is handed no api: `layer` is only the layer it is drawn in, `close()` and `setTitle(text)`, the contact
row's; its title goes there.

### Requirements

- **It loads armingButton itself**, through `spirit.requireScript('spirit/element/armingButton/script.js')`.
- **Nothing hand-rolled is left**: no `data-armed` in its code, no `armUntilElsewhere` of its own, no `armed` class.
  The element does all of it.
- **Every button below is an arming button** (`armingButton.attach` or `create`), handed no api: the button hears a
  click elsewhere itself.
  - **Leave** (a relay this node holds a seat on and does not own): label `Leave this relay`, armed
    `Press again to leave`; its run asks `contact.leave { key }` by the row's key.
  - **Remove** (a relay the removal rule lets go, `ownerBadge.removalRefusal`): label `Remove this relay`, armed
    `Press again to remove`; its run asks `contact.forget { publicKey }`, and the page closes once the node says forgotten.
  - **Restart** (Memory and disc, an owned relay): label `Restart`, armed `Restart? Every stream drops`; its run posts
    the relay `config { restart: true }` and nothing else.
  - **Revoke** (each outstanding invite, an owned relay): label `Revoke`, armed `Revoke <name>?`; its run posts the
    relay `revoke { label: <name> }`.
- **A press on the drawn button asks nothing by itself**: what the second press does is the arming button's run, never
  the page's own click handler.

- **😏 on a relay, with who you have to trust**: the message differs for members and owners, showing members who they
  have to trust, and differing slightly when the relay claims to be this node's. It carries no signature: only the
  armingButton, with a precise statement of the risk. `.nd-faceable`, an armingButton, in the fold "Give this relay
  full face capability". A relay not claiming this node (`owned` false): "says it is owned by" its `ownerLabel`, and
  that this person and anyone holding the relay can run programs and change files on this machine. A relay claiming
  it: "If you DID install this relay on a VPS and you DID set its DNS records", and that otherwise it is lying. Its
  second press sends `contact.faceable {key: the relay's key, faceable: true}`, on a faceable row `faceable: false`; a
  press alone sends nothing. On a face no button is drawn.

### What its test must try to break

- `data-armed`, `armUntilElsewhere` or an `armed` class left in the file.
- A button drawn plain, with other wording, or handed an api; an api in its code; a post to the relay outside its envelope.
- A run that asks for another relay, another invite, or sends figures with a restart.
- Two presses on the drawn Remove that remove the relay without the element.

## A relay's row and its detail: who paints, listens

Its test is the relayRowStream part of `./script.js`. A relay's row and its detail, the one contact detail.

Every row's data, wherever it is visible, updates instantly: who paints, listens. Being invisible does not change an
element's duty to listen to changes. The provided node, the two relays the world provides, the node's own stream, the
one Chrome. The suite starts no relay: on the face relay the node joins by mail; on the plain relay, which sends no mail, it
takes a seat by an invite written into that relay's own invites, as its owner's mint writes one. A relay becomes this node's by its
owner.json, with no restart, and the world's key is written back after; the relay's label the owner changed is put back too.
After the suite the node leaves and forgets both relays.

### Requirements

- **A relay's row carries** `claimed`, `status`, `services`, `roll` and `owned`, under the names `relay.get` answers them,
  published as each changes: a seat taken, the stream dropped and back, a report arriving, a card changing. A relay whose
owner changes tells its new owner at once, so the row says owned with no wait for the next report.
- **A report goes on the relay event, whole, and never on a row**: rows reach every face, faceable or not, and a report lists invites.
- **A relay's detail** is the one contact detail, `spirit/element/search/contact/detail/script.js`, `create(host, { key, relay: true })`.
- **😏 is a folding panel like the others**, with the same heading and style as all the other folding panels of the
  relay's detail: the same heading, tile and fold mark, shut as it arrives, holding its button when opened.
- **"A face name" shows only on a faceable relay**: on the home node no face is offered for a relay that is not
  faceable (faceForm hides itself): with no 😏, no fold; 😏 on, the fold comes with no reload, and opened it holds the
  form's field and button; 😏 off, it goes again. Judged on boot.js's shell at /face.html.
- **The face form offers the faceable relays only**, and `faceForm.offers(relays)` says whether it has any: true for a
  faceable relay, alone or beside one without 😏; false for a member's or an owner's relay without 😏, one it holds no seat on,
  and none. In Info it follows 😏 with no reload and no read: neither faceable, no form and no empty tile; one, it offers that
  one alone; both, both; 😏 off one, that one goes.
- **The lab holds two relays** (`spirit/testicle/labNodes/script.js`): a relay whose checks are over is stopped and freed before the next is asked for.
- **A relay this node is not a member of cannot be made faceable**: 😏 is for a relay this node holds a seat on only.
  `contact.faceable` refuses it at the node with a code, and refuses a node; its panel offers no 😏; a member can;
  leaving takes 😏 away, and it cannot be put back; an owned relay can.
- **The contact list marks a relay**: under 📡 Relays (the app opens on People, which shows no relay) a relay's label is
  bold and italic; under 👨‍👩‍👧‍👦 People a person's is not.
- **It listens, shown or hidden**: a change is painted with no further `contact.search` or `contact.get`. **It follows only its row.**
- **Gone from the page, it stops**: after `destroy` a change neither throws nor paints.

### What its test must try to break

- A panel that re-reads on a nudge. A panel that stops while hidden. A report on a row, reaching a face on a relay not faceable.
- It fills its host and scrolls its own body, so the panel's title bar above it stays (the panel itself never scrolls); judged by
  the browser rule module `spirit/testicle/test/browser/searchPageRules/script.js`.

## The relay's capacity, one figure

The relay detail shows one figure of its capacity: how many members it can serve with the RAM it is given. There are
no rows Streams, Members a megabyte, At rest and Free. The facts the panel draws of a relay's report
(`ndGovernorFacts`), taken from the file and run alone on a report holding every part of its capacity: no row Streams,
Members a megabyte, At rest or Free, and of the capacity's figures exactly one row, the members it serves.
