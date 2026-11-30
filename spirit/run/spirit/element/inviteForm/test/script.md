# spirit/element/inviteForm/script.js

The invite form, one shell element (goal/G49.37): the relay details' redeem-invite form, lifted into an element of its own and
shared by Join and the relay details (Andy: *"yes."*). An invite needs no third party: a relay mints one for a name, and its token
and that name take the seat through `contact.claim`, a verb the node already has. Its test: `./script.js`.

## How it is tested

The browser file runs in node on a window and a document of its own, a small stub of the DOM calls the form makes. The contact
branch is a recorder handed as requireScript's answer; the label type is the real one.

## Requirements

- `create(container, opts)` draws the fields in Andy's order of the phone call (*"invite name and invite token and the last
  (optional) my public label"*), then its Claim button; `destroy()` leaves the container empty.
- A claim goes through `contact.claim` with the relay's key (`opts.key()`, or the relay picked from `opts.relays`), the token as
  `invite`, the name on it as `inviteLabel` and the public label as `name`; left empty, the public label is the invite name.
- A token without the name on it, nothing typed at all, or a public label the label type refuses is said and never sent.
- The owner claims with a name alone, no invite.
- A seat taken, or one already this node's (a 409 with `mine`), is said, and `opts.claimed` hears it; a refusal is said, and it
  hears nothing.
- With several relays and no key handed, it draws a dropdown of them; Enter in a field is the button.

## What its test must try to break

- Fields in another order; a claim with the token and the name swapped, or sent with no key.
- A half-copied invite or a bad label let through to the wire; a refusal heard as a seat.
