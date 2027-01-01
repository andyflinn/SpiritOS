# spirit/relay/processor/script.js

The relay. This test holds one part of it: the two mails it sends, the join mail and the face's login
mail, so neither can be used to lead a user to a look-alike site. A relay is made on a scratch folder, its mailer a
stand-in; nothing is sent.

## Requirements

- **The join mail goes only to a link on the asker's own computer**: the relay refuses to send a join mail unless the
  link in it points to the asker's own computer, so senders cannot use the relay to send phishing mails. The relay reads the link as an address, the way a browser does, and mails it only when all of these hold:
  the scheme is exactly http; the host is exactly 127.0.0.1; any port, or none; no user name or password (nothing
  before an @); the path starts with `/`. Anything else is refused, and no mail is sent.
  - The link a node sends, `http://127.0.0.1:<port>/face.html?app=join`, is mailed; so is one with no port.
  - A text test is not enough: `http://127.0.0.1.evil.com/` and `http://127.0.0.1:1@evil.com/` both pass one and
    open the phisher's site. Both are refused, as are https, localhost, 127.0.0.2, another site, a 127.0.0.1 only in the query and a user name
    on 127.0.0.1.
- **The login mail carries no link**, so a fake login mail cannot lead the user to a look-alike site. Asked with the member's own email, the relay mails a login that:
  - carries the token only, on a line of its own, easy to copy;
  - says where to paste it: *"Open your face by typing its address or from your bookmark, never from a link in a mail,
    and paste this token into its Log in field."*;
  - holds no link, and does not write out the face's address either, since most mail programs turn an address into a
    link by themselves.
  The token, pasted into the Log in field (`faceLogin(name, token)`), logs in.

- **A long search does not stop the relay**: the relay does not crash or hang, and the test imitates the attacker
  whose long search query would stall the relay's event loop for seconds. With 500 members seated and connected, one of them sends the longest search the wire carries, sealed to the
  relay, the call `spirit.relay.search`, in the one shape of every request to a relay (about 16,600 characters; a longer one,
  such as 60,000, is refused 413 by the wire). While it is
  answered, a tick every 5 ms must never wait more than 250 ms, and the search is still answered.

## What its test must try to break

- One search holding the relay's event loop, every other request waiting behind it.
- A join link mailed whose host only begins with 127.0.0.1, or carries a user name before an @, or is https, localhost
  or another site.
- The node's own link, with its port, refused.
- A login mail holding a link or the face's address, or without the words saying where to paste the token.
- A token that no longer logs in when pasted.

## Requirements: the face comes back by itself

A face reconnects by itself, with no refresh. The face retries only once its stream ends (spirit/shell/boot/script.js, every 5 seconds), so the relay ends a face's stream when the home node's feed into it goes.

On the face relay testicle provides (spirit/testicle/headLessChrome/script.js `providedRelay`), a member the suite seats there under a name of its own for the run, with a face, its node present and its face logged in; the face's stream (the call `spirit.relay.face.events` at the relay's one door, `POST /spirit`, its `spirit_face` cookie, its own host and Origin) and the home node's feed (`POST /spirit`, the call `spirit.relay.face.feed` named in `X-Spirit-Call`, signed for this relay and `stream`) over HTTP; there are no routes `GET /face/stream` and `POST /spirit/relay/face/stream`:

- The face opens its stream and the home node hears `face-open`; the feed's lines reach the face.
- **A feed replaced by a newer one** goes, and the face's stream stays open: the newer feed still reaches it.
- **The feed into the face goes** (as when the home node goes away): the relay ends the face's stream.
- The face opens its stream again: the home node hears `face-open` once more, and a new feed reaches the face, no reload.
- **A second page takes the face's stream**, of the same login or of another: the stream it replaces is told `taken` before it ends, so that page stops and offers to connect there, instead of reconnecting and taking it back.

## What its test must try to break: the face

- A face's stream left open and silent after its node's feed went.
- A face's stream ended by an old feed that a newer one already replaced.

## No route caching

The relay sends no route event after an exchange. Its announcement of a member stays for what the node uses of it, the
member's label and presence. Two members of a scratch relay on their streams; A posts to B, B answers: from
the answer on, neither stream hears a route event.

## The owner is read from owner.json whenever it changes

The relay reads its owner from owner.json, in its state folder, at start, and again each time that file changes while it runs: a key
written there is the relay's owner at once, with no restart, and the new owner gets its member row as at start, and, when it
is present, its status report at once; the old owner's
row no longer says owner. A half-written or broken owner.json leaves the relay its last good owner; owner.json gone leaves it
none. A relay with members and no owner, whose owner restores owner.json, takes claims again without a restart. The watch keeps
no process alive, and the relay's close() ends it; the suite closes every relay it builds.

## The card says sendMail only once the owner's email is confirmed

The relay's card says services.sendMail only when a mail driver is loaded and the owner's own member row holds an email
confirmed through its link. On a relay of its own, its mail kept: with a driver and the owner unconfirmed the card says no
sendMail; another member confirming their email changes nothing; once the owner has confirmed theirs through the real join and its
code, it says sendMail; with no driver loaded it says no, whatever the owner's row holds.

The scratch relay is planted with the tree's own relayAuth, handed its home: the copy's would load the copy's spirit object.

- One card logic for relay and node: the relay's card answer carries a node card nodeCard.verify accepts, found
  in the answer as a whole or in any of its values (no field name chosen): its publicKey the relay's identity, its sealKey the relay's
  cipher key, its owner the ownerKey, its name the label; after a label change, it names the new label and its counter is higher.

## The relay admits only the members it can serve at full blast

The relay assumes all members running full blast to compute how many members it allows; otherwise there can be no
guarantee. A relay given a RAM figure and a memory at rest seats floor((RAM - at rest) / (idle cost + 3 x STREAM_BACKLOG_MAX))
members, its owner counted in the roll, the idle cost its own platform's (windows, wsl or ubuntu; the measurements are by
platform), and refuses the next, by its mint or its claim. The RAM figure is chosen from the limits' own
numbers, so the check holds whatever idle cost publishdata measures.

## No limit on a member's posts a minute

A relay with its owner and one seated member: the
owner posts 650 times within the minute to that member, each post signed as a node signs it, and none is refused as too many posts
(no 429, no perMin). The owner's status, sent on its stream as a relay-status event, names no memberPerMin cap. A stranger's rules
(the address table) are not judged here.
- A member's own ask of the relay, sent while that member has no stream open (just joined, its stream not up yet), is answered on the post itself, as a public ask is; with a stream open, on the stream. So a node that asks right after joining is answered, never left waiting for an answer sent down a stream that is not there.
- A stranger's first ban, before it doubles, is 20 ms (then 40, 80 and 160 ms), or `deps.strangerBanMs` when the relay is made with it (a scratch relay in a test), never above the top; the doubling to at most an hour is the same, so that automated login attempts are discouraged.
