# spirit/relay/server/script.js

The spirit.relay branch's node work: the relay's verbs, spirit.relay.<verb> at its one door, POST /spirit, run by the one server
started as a relay (`spirit/server/script.js --relay`). The entire set of relay verbs is spirit.relay.<verb>, with only one
door, /spirit; there is no spirit.server.relay. This test holds parts of it: how it serves a face its files, the face
page and a token in its address, and who may post to the face's routes. The face relay testicle provides and the provided node
are asked the same addresses; the posts go to that face relay, two members seated on it for the run under names of their own
(`providedRelay`). The suite starts no relay: it uses the two relays the world brings up, the face one and the plain one
that sends no mail, and puts back what it wrote into them. Its strangers post from 127.0.0.2, so a stranger held back by
its address never holds back the suites after it, which reach the same relays from 127.0.0.1. The relays run this code
the same day as the nodes (no backward compatibility before alpha).

## Requirements

- **No compression in front of the relay**: no Caddy config in the repo's bash/ (any file there that holds `reverse_proxy`) has an `encode` directive. gzip holds the face stream's small lines, its beats, back until more data comes, and the face then finds its stream silent and drops it.

- **The same static rule as the node, and no list**: the static file serving logic is the exact same on the relay as on
  the node, and there is no relay list: no FACE_FILES. Each address asked is answered
  as the node answers it, the same status and the same bytes where it serves: `/spirit/script.js`, the seal, the boot,
  `spirit/shell/shell.css` and codeMirror's library served; `spirit/state/identity.json`, the relay's own code,
  `spirit/fs/fileSystem/script.js` and the relay's own `spirit/state/face.json` refused, and its own code, this module and
  `spirit/server/script.js`; face.html at `/`. No FACE_FILES in either.
- **Its verbs at the one door**: `spirit.relay.post` and `spirit.relay.reply` at POST /spirit refuse bad arguments
  with a 4xx of their own, never a 404 or no-such-verb; the old routes under api and under /spirit/relay answer 404 or 405.
- **A face's "/" is fixed**: a face subdomain has a fixed "/" handling and nothing else. With a `run://index.html` in the
  relay's tree, served to a face at `/index.html`, a face's `/` still serves face.html.
- **The relay's own "/" for the world**: the relay owner can install a simple static website on the VPS. With that
  `run://index.html`, `/` asked under the relay's own name, as Caddy passes a visitor on from loopback, answers it.
  Under that name, as anywhere, `spirit/state/` is refused.
- **The address Caddy asks**: the face allowed question stays a plain address, `GET /face/allowed?domain=<name>` (its
  document spirit/face/allowed.md): asked at 127.0.0.1, `GET /face/allowed?domain=<a face's host>` answers 200, and for a
  name the relay serves no face at, 404.
- **The face page takes no token from its address**, as the login mail carries no link:
  asked with `/?<token>`, the page at `/` serves face.html and sets no login cookie. The token is pasted into the Log in field only.
- **Only the face's own page posts to its /face/ routes**: on every /face/ POST the relay requires an Origin equal to the
  face's own host, a session whose name matches faceAt(host).name, and Content-Type: application/json. On a scratch
  relay with two faces, present and logged in: `spirit.relay.face.call` (the old `/face/call`) with an Origin of another
  face, with no Origin, as text/plain, or with another member's session is refused, a 4xx, and no face event reaches any
  node. `spirit.relay.face.state` (of the old `/face/api`) with an Origin of another face is refused too. The face's own
  page, its Origin and json, still reaches both.

## What its test must try to break

- A list of files of its own, and an address it answers otherwise than the node.
- A token in the face page's address that still logs in.
- A page on another member's face driving this member's node.

## The attacker at the relay's door

A section of this test. The node's doors are `garbage.js`; this is the relay's.

### Requirements

- **A relay of its own** (`spirit/testicle/headLessChrome/script.js`, `scratchRelay`): a scratch copy of the tracked files of
  `spirit/run`, a relay identity planted and an owner written as a relay is installed, a face domain
  (`spirit/state/face.json`), `spirit/server/script.js --relay` on a free port with DEBUG on. Never a live relay.
- **Introspect, then throw garbage**: first the relay's own api is introspected, as its garbage list
  (`spirit/testicle/garbageArguments/script.js`, made from the relay's verb files), each entry an ask's body
  `{ body: { <verb>: args } }`; then garbage is thrown.
- **Every relay verb takes bad arguments**: all servers (node and relay) are tested by throwing malformed paths and
  malformed, invalid arguments at them. Every entry called by its verb's name, `spirit.relay.<verb>`, the signed packet
  with no to, signed by the relay's owner, so it passes the door and reaches the verb, and again by a stranger, as
  anybody may send it; batches of 20, each followed by a plain request.
- **Raw requests at every door**, imitating an attacker trying to crash the servers by throwing anything at the api,
  over a bare socket, at POST /spirit: as the args of `spirit.relay.post` and `spirit.relay.reply`,
  written around as they are, and as the raw body of the uploads `spirit.relay.face.answer` and `spirit.relay.face.feed`, named
  in `X-Spirit-Call`: bodies that are not JSON, JSON that is no object, deeply nested, `__proto__` and
  `constructor` keys, invalid UTF-8, wrong field types, no or a forged signature, signed texts that are not JSON, huge, or
  hold a NUL, no or a wrong Content-Type, a body cut off, one past `BODY_MAX`, a Content-Length past what is sent; the
  face's verbs under a face's host (`spirit.relay.face.login`, `face.call`, `face.events`) and `/face/allowed`; `/face/file`
  answers 404; the members' stream, `spirit.relay.stream`, with garbage signatures and keys; a request line that is not HTTP, a header with no colon.
- **Malformed paths**, GET and POST, at the relay's host and at a face's: climbing, encoded, doubled slashes, very long,
  bad percent-encoding, and NUL bytes last.
- **Passing**: the server does not crash or hang. Every answer has a status; no 5xx, but the relay's capacity refusal (a
  503 saying `retryAfterMs`: capacity is a refusal, never a drop); no failed handler; after every batch and every raw
  request the relay answers a plain request within 3 s; the relay still runs at the end. A held request (a body cut
  off, a stream) may be held, as long as the relay answers everybody else.
- The number of asks is said up front.

- **One header must not crash the relay**: the status is clamped to an integer from 100 to 599 (else 502), and faceAnswer
  and faceFeed are wrapped in try/catch. On a scratch relay with a face, a member answers their own face's call, signed,
  as `spirit.relay.face.answer` (its name, id and signature in headers), with `x-spirit-status` 99, 1000, abc, -1, 0,
  600 and 1.5: the relay goes on, and the viewer gets 502. A bad `x-spirit-type` leaves it running too. A good status,
  201, still reaches the viewer as it is.

### What its test must try to break

- A relay killed, or left unanswering, by any one request or batch: each is its own check, named by what was sent.
- A 5xx or a failed handler for garbage.

### Known

- A stranger's asks are mostly refused 429 by the relay's address table before they reach a verb; the owner's reach it.

## No route caching

A post carries no hints: the node sends none, there is no hint signature, and the relay does not take a post with
hints. The two relays the world provides (a stranger's second post within its minute is held by its address, 429, which is no refusal
of hints): a signed card ask, `spirit.relay.card` with no to, as it is is taken (200); the same with hints and a
hint signature beside it is refused as a bad request (400).

## A forged signature is refused, not merely survived

A packet with a faked signature is refused by the relay with a refusal; that the relay does not crash is not enough. A
post claiming to be from the relay's own owner, with a real signature by that owner over another text, is answered
with a 4xx by `spirit.relay.post`, the card ask `spirit.relay.card`, `spirit.relay.reply`, `spirit.relay.face.answer` and
`spirit.relay.face.feed` (the uploads with the claim in their headers); each call otherwise whole, so the refusal is never the
branch's argument check.

## One roll: the member roll in the contact roll

The member roll's duties are in the contact table. The relay's roll is read from its own `node.db` through
`spirit/nodeStore`, its `contact` table.

- A claim writes the member's row in the relay's contact table, flagged `member`; `spirit.contact` answers its owner the same
  verbs on the relay as on their node; no script of `spirit/contact` asks `spirit.IS_RELAY`.
- On the relay a member row's `label` is the name the member sent; no script keeps a column named `publicLabel` (no SQL
  naming it, no column defined by that name). This is read as the store: the field name publicLabel on the wire is a
  wire format, and the wire field is not judged.
- A relay of one seat (scratchRelay's `ramLimitMB`, 1 MB) owned by the same node takes its owner's claim into that seat;
  past it, the owner's invite is refused, the relay full (507, *this relay is full*). The owner's own seat is their
  add-contact: on the owner's own relays, an add-contact (from the shadow, for example) is subject to the seat limit,
  and there are not two categories of contacts. A node that only asked that relay's card has a row there, kept by
  nobody; the owner's `spirit.contact` `accept` of it on that relay is refused relay-full, and the row is not kept.
- The owner's search on their relay matches their own name for a member, which the member never learns; a member who
  is not the owner finds a member by the name that member sent, and is neither matched nor answered by the owner's own
  name, the face logins, the email or emailVerified.
- The owner's own name for a contact reaches the relay they own that holds the key; the name the member sent stays
  beside it; overwritten on the relay, it is sent again at the owner's next connect.
- On a relay an application for a face name is refused as a relay, since a relay is never a face client: not for the
  key, nor as no relay of its list, where the owner's node refuses the same application as no relay of its list.

#### What its test must try to break

The scratch relay with its owner seated as `zzown`, and a second scratch node `zzbee`, first holding the relay on its list, then
seated by the owner's invite (minted through the relay's own verb) and acquired by the owner. The relay's rows are read from its
`node.db` after each act, polled where the act travels. A relay takes no search from a node with no seat, so the
"stranger" is `zzbee` seated, not the owner. The own-seat check is the owner's `accept` on a one-seat relay.

## Judged in the start/stop suite

Nodes are started and stopped only in the start/stop suite. The checks of scratch nodes seated on a scratch relay,
which restart those nodes, run in spirit/testicle/restart/test/script.js, judging this script; what is written about
them here holds.
