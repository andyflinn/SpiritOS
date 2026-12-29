# spirit/element/nodeInfo/script.js

What this node says about itself, an element: all of Info.
The Info app is its wrapper (`spirit/app/info/element/script.js`): such apps are wrappers for spirit/element/ things. Its test
is `./script.js`, the one test file of nodeInfo.js; the rotate key dialog opening over Info on a real page is judged in its
rotate part, the sections below.

## Requirements

- **Mounted the new shell's way**: it sets `spirit.elements.nodeInfo = { create(container, { open }) -> { ready,
  destroy() } }`. `ready` settles once the card is read and kept (or said refused). No `spirit.shell.activateApp`, no
  `callDialog` of the old shell.
- **It loads what it uses itself** (rule/26), through `spirit.requireScript`: `spirit/element/changeMyLabel/script.js`,
  `changeMyDescription.js`, `joinForm.js`, `faceForm.js`, `rowForm.js` and `panel.js`; `spirit/element/rotateKey/script.js` only
  when the dialog is opened. A part refused, it says that part's error, `<path> could not be loaded: <reason>` (a use finding its part's error writes the error's message in its place).
- **What it needs, it gets itself**: every element gets the interfaces it needs. The spirit object's
  branches (`spirit.required.spirit.node.api.card`, contact.search and contact.get, through `spirit.readyPromise` and `spirit.callOutcome`); no api, no
  `api.verb`, no `peerPost`.
- **The page**: it empties its container and draws one fill box: the heading *What this node says about itself*, the
  note *Anybody who asks this node is told these two things, whether or not you have ever met. Nothing else about this
  box is answered to a stranger.*, then a slot each for the name, the description, what it says, the email form, the face
  form and the rotate row.
- **Its two fields are the two elements**: changeMyLabel in the name slot, changeMyDescription in the
  description slot, each made with its container alone (no api handed); each holds its own rule, check and save.
- **The card**: it requires the node branch's interface (`spirit.requireScript('spirit/script.js')`, the spirit branch, which brings its data.js; no data.js
  itself), asks `spirit.required.spirit.node.api.card({})`
  once and keeps the answer in `spirit.required.spirit.data.node.data.card`, from which each field draws itself. A refusal
  is said in the node's words and nothing is kept; no answer is said as *node.card did not answer*.
- **No key is shown**, no indication of keys in any user interface: neither the node's nor a relay's.
- **The two forms**: the email form (`joinForm.mount`) above the face form (`faceForm.mount`), each in its slot, over the
  relays this node holds a seat on: from contact.search and contact.get, only a row claimed or owned whose roll names the
  relay's key. The email form picks among them (`pick: 'seated'`); neither is handed an escape (each escapes with
  `spirit.escapeHtml` itself); the face form is
  handed a `reload` that asks contact.search again and draws both forms again. The relays land when they land: the fields
  and the card do not wait for them. contact.search refused, both forms are drawn over no relay and nothing throws.
- **There is no "What each relay calls you"**: no relay table, no push of a saved name to every relay,
  no rename.
- **Nothing ticks**: no timer; nothing changes without this element asking.
- **The key rotation is a rowForm**, `[🆘] [Rotate this node's cipher key]`: one, in the rotate
  slot, its icon 🆘, its button `Rotate this node's cipher key`, its span empty; no button of its own. Pressing it rotates
  nothing; it opens the rotate key dialog (`spirit/element/rotateKey/script.js`) as a layer over Info, a panel that opens exactly over the calling panel, new-shell-style, as fstat does; key `rotateKey`, 🆘 and the
  label *Rotate this node's cipher key*:
  - through the mounter's stack, `opts.open(key, spec)`, when it is handed one; it then makes no stack of its own;
  - otherwise through its own panel.js stack, `spirit.elements.panel.create(its box, its page)`, so the layer covers all
    of Info and its ✕ shows Info again.
  The layer's fill loads rotateKey.js and makes `spirit.elements.rotateKey.create(pane, {})` in the layer's pane,
  answering it to destroy; a layer closed before that loads gets nothing made.
- **destroy()** destroys both fields, both forms (each made once by its `create`, then handed the relays again by its
  `mount`; each holds a contact watch, rule/8) and its own stack (the dialog with it) and empties its container. A card or relays
  that land after destroy keep nothing and draw nothing.

## What its test must try to break

- A field drawn by nodeInfo itself, or handed an api.
- node.card's answer not kept in the node card, or kept after destroy, or a refusal not said.
- A form offered a relay this node holds no seat on, or the fields waiting on the relays.
- A key shown anywhere.
- A rotate button that rotates, opens the old shell's dialog, opens outside the mounter's stack when handed one, or
  makes its own stack beside the mounter's.
- The relay table, the push or the rename in the file; a timer.

## Info's two relay forms

The forms part of `spirit/run/spirit/element/nodeInfo/test/script.js`.

Setting a relay faceable is what makes the face form appear in "info"; the email form always shows in "info".

nodeInfo.js runs on a bare window, with the real joinForm.js and faceForm.js. The rowForm is a stand-in. contact.search and contact.get answer as the contact branch's own `status` does: `{ status, text, body: { rows, ... } }`. Its rows are a seat on A (claimed), one on O (owned), and B, which is only listed. Faceable is a row's `faceable`, the field faceForm reads.

### Requirements

- **9. The email form always shows.**
  - It shows with seats and none faceable.
  - It shows with A faceable.
  - It shows with no seat on any relay.
- **10. The face form only for a faceable relay.**
  - With no relay faceable, there is no face form.
  - With A faceable, the face form shows, and it offers A alone.

## spirit/element/nodeInfo/script.js: all of Info in one element

Its test is the parts part of `./script.js`: nodeInfo.js read as it is, comments stripped.

Such apps are wrappers for spirit/element/ things, and mount in the new format of the new shell.

### Requirements

- Info's own parts are in `spirit/element/nodeInfo/script.js`: it is there, it asks contact.search, contact.get and node.card, and it draws the rotate button.

## The rotate key dialog, an element over Info

Its test is the rotate part of `./script.js`: the tree read as it is, then a real node on a lab node reset to the files under test (tracked and new, not ignored) and real clicks in a real Chrome on `/face.html`, Info opened from its tile in the shell app. No key is rotated: the page's `node.rotateCipher` is replaced by a recorder that refuses, and the node's card is compared before and after. The dialog's own test is `../../rotateKey/test/script.js`; this one judges where it stands and the opening.

Info's rotate button does not open the old shell's dialog: the dialog is a panel that opens exactly over the calling panel, new-shell-style, as fstat does.

### Requirements

#### No old shell dialog

- nodeInfo opens no dialog of the old shell: no `callDialog` in `spirit/element/nodeInfo/script.js`.
- The element alone, its explanation, its button and its arming, is `../../rotateKey/test/script.js`'s own test; here it is judged over Info.

#### Over Info, through panel.js

- Info's Rotate this node's cipher key opens the dialog: its explanation shows and Info's name and description fields are out of view.
- Like fstat: as file opens fstat, over all of the one that opens it, its bar too (the file suite's "one bar in view"): one bar in view, not Info's, and one panel.js close (`.app-container-close`) in view.
- The layer shows Rotate the key; one press arms it and rotates nothing.
- Its ✕ shows Info again, the dialog out of view, and Info's bar is the one in view again.
- The node's card is as it was.
