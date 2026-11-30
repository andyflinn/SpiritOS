# spirit/element/joinForm/script.js, its form

The join form, a rowForm, in its modes (goal/G41.27). Its test is `./script.js`. Join, Info and the relay details
draw it by mount (goal/G40.10: *"the SAME FUCKING FORM EVERYWHERE"*).

It escapes what it draws with `spirit.escapeHtml` itself (goal/G43.24; Andy: *"every element that accesses ANY api must
require them themselves"*): no escape is handed to it, and a mounter hands only its relays and its own options.

Andy, on G41.27: *"joinForm? it has several modes:\n\nsuggestions?"*, then *"wsl, agreed."* to these:

- Join (no seat): `[➕] [relay ▾] [email] [Join]`
- Change (seated): `[✏️] [relay ▾] [email] [Change]`
- Fixed (relay details): the same, the dropdown fixed to its one relay.
- The icon follows the mode, as the words do. The words Relay and Your email go. The title stays above the bubble, the
  sent line below.

Whether the form changes its icon and button in place or is drawn again when the mode changes is the builder's: the
test asks only what is seen after a pick.

Asked of a real browser, the real rowForm composed: `./joinForm-laid.html`, opened at
`/DEBUG/spirit/element/joinForm/test/joinForm-laid.html` on a scratch node with its DEBUG on (`spirit/testicle/headLessChrome/script.js`), two relays
(Alpha with no seat, Beta seated), the form mounted on both, then on Beta fixed.

## Requirements

- **It loads the rowForm itself** (rule/26).
- **Join**, Alpha picked: one rowForm on the page in its box, ➕ and Join; its span the relay dropdown, then the email
  input, and nothing else; no Relay or Your email in the bubble; the title Join a relay above the bubble; Join the only
  such button.
- **Change**, Beta picked in the dropdown: the same, now ✏️ and Change, the title Change email address.
- **Fixed** to Beta: ✏️ and Change; the dropdown holds Beta alone and is fixed.
- **A press**, the email empty: the line saying why stands below the bubble, not in it.
- **A press with an email** asks the relay through the rowForm's `press` (goal/G47.1, Q20; Andy: *"mark the button busy from press until the mounter's answer comes"*): the button stays busy, disabled with its turning mark, while the relay is asked. Enter in the email presses the button.

## What its test must try to break

- A form of its own instead of a rowForm; an icon that does not follow the mode; the words left in the bubble.
- More than the dropdown and the email in the span; the title in the bubble, or the line of what was sent.

## What Join offers, per relay (goal/G49.37)

The box: *"a relay whose card says services.sendMail: the email form, as today (contact.join)"*; *"any relay: an invite field, the
invite and its label, taking the seat through contact.claim"*; *"with no known relay that sends mail, the email form is not shown,
and the invite field is"*. The page (`./joinForm-laid.html`, `offers`) mounts the form on a relay that sends mail and one that does
not, with `contact.claim` kept as it is called:

- on the mail relay, the email form; on the other, none;
- on the relay that sends no mail, an invite field and its label: at least two text fields besides the email (judged by what
  they do, below); with only relays that send mail, the email form and no invite field (goal/G49.37; Andy: "Why offer a tedious
  method when a simple, more automatic options is available?", "cw. box it, build it");
- with only the relay that sends no mail, no email form, and the invite field;
- the invite sent calls `contact.claim` with that relay's key, the invite and its label.

The relays of the older modes say they send mail, as the email form is now for those alone.

The invite's fields are judged by what they do, not by their names (goal/G49.37; Andy's yes to lifting the relay details' one
invite form, its invite word, its token and the public name): the form draws at least two text fields besides the email on every
relay, and, each filled with a value of its own and sent, `contact.claim` is handed the relay's key and two of those values, one
as `invite` and the other as `inviteLabel`.
- On a relay this node owns (its row says owned) whose card says no mail yet, the email form is still drawn, so the owner can
  confirm his email, after which the relay says sendMail (goal/G49.37, box v6).
