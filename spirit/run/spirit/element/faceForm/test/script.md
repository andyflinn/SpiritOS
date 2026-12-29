# spirit/element/faceForm/script.js, its form

The face form, a rowForm. Its test is `./script.js`. Join, Info and the relay details draw it by mount.

It escapes what it draws with `spirit.escapeHtml` itself (every element that uses any api requires it itself): no escape is handed to it, and a mounter hands only its relays and its own options.

Its layout: `[❓] [Relay▾][Face-name-input][Ask-button]`. A line saying what a press did (a refusal, a result) is the
mounter's, below the bubble, not in it.

Asked of a real browser, the real rowForm composed: `./faceForm-laid.html`, opened at
`/spirit/element/faceForm/test/faceForm-laid.html` on a scratch node (`spirit/testicle/headLessChrome/script.js`), three relays
(Alpha with no seat, Beta seated with a face name, Gamma owned), the form mounted on them, then fixed to Gamma.

## Requirements

- **It loads the rowForm itself** (rule/26).
- **One rowForm**, its icon ❓ and its button Ask.
- **Its span holds the relay dropdown, then the face name input**, and nothing else; the dropdown offers the relays this
  node is seated on and that are faceable (Beta, Gamma; not Delta, seated and not faceable), or, fixed, its one relay, disabled.
- **The words Relay and Face name are not** in the bubble.
- **Its title**, A face name on one relay, stands above the bubble; **what this node holds** on the relay stands below
  it, not in it.
- **Its Ask is the rowForm's button**, the only one.
- **A face only on a faceable relay** (😏 faceable is what opens the face and the face forms): `offers` answers true for a seated faceable relay and false for one that is not.
- **With no relay this node is seated on and faceable, it draws nothing**: it does not show for a user with zero verified emails anywhere.
- **A press with no face name** says so on a line below the bubble, not in it.
- **A press with a face name** asks the relay through the rowForm's `press`, the button busy from the press until the mounter's answer comes: Ask stays busy, disabled with its turning mark, while the relay is asked. Enter in the name presses Ask.

## What its test must try to break

- A form of its own instead of a rowForm; another icon or button; the words left in the bubble.
- More than the dropdown and the name in the span; the title, the holding line or the answer inside the bubble.
