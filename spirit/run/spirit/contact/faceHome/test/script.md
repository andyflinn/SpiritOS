# spirit/contact/faceHome/script.js

How a home node answers its face. No relay may run a verb on this node through a face unless this node set a face there and set that relay faceable. `createFaceHome` runs on stand-ins that keep what reached them.

## The options it needs

- `faceSet(url)`: true when this node set a face on that relay.
- `faceable(url)`: true when that relay is set faceable.

`spirit/server/script.js` gives both from the relay's row (`relayKeys.faceOf`, and the row's `faceable`). Each counts only when it answers `true`. With no `faceSet` given it refuses: closed, not open. A face is controlled by faceable alone; ownership of a node or relay has no bearing on it.

## Requirements

- **A relay where this node set no face gets nothing**: a call, allowed or not, unsealed, sealed or in pieces, never reaches the door and is answered a refusal, a 4xx with a `code`; a file is not served; the keys are not answered; face-open starts no stream.
- **The relay where this node set a face, and set faceable, works**: `node.card` reaches the door, sealed too; a file is served; the keys are answered; face-open starts the stream.
- **A face is whole, or there is none**: the home node answers a face only from a faceable relay, one check, and a face it answers is a full face. On a relay with this node's face, not faceable, a call is refused and never reaches the door. There is no half face: no list of verbs kept off a face.
- **Faceable takes the node's own word, and a face there**: only `true` counts as faceable; a faceable relay where this node set no face gets nothing.
- **`contact.faceable` never comes through a face**, only from home: refused with a code on any relay, one this node owns too, sealed or not.
- **`owner.command` goes with faceable**: refused from a face on a relay that is not faceable, with everything else above; every verb reaches the door on a faceable one.

## What its test must try to break

- A shell run from a relay holding no face of this node's, by any form of request.
- A call from a relay not faceable reached the door, sealed or in pieces.
- A fix so wide that the face stops working on its own relay.

## A face on a faceable relay gets what the loopback gets

Bundles, branches and grants, a job deleted, running jobs, join steps, relay events; nothing is held back but changing faceable. Here `o.events` is a stand-in, and a relay event comes as `server.js` sends it.

- **A face on a faceable relay hears each of those whole and once**, a job of a type nobody has listed too, and a server's job with its log. Packets are not judged.
- **A relay not faceable gets no stream**: face-open there starts none, as on a relay where this node set no face.
- **An owner's relay event is one line**: it reaches a face by the node's dispatcher alone.
- **A face on a faceable relay that opens gets the jobs a loopback page gets on connect** (`event.js`, the snapshot). The envelope is the builder's: only that each job is on the stream is judged.
- The snapshot is sealed and written in slices, the node yielding between them, so the face's calls are answered while it is sent; an event that comes meanwhile is written after the snapshot.
- **The queue does not change**: its levels are as they were, one write at a time, and nothing new is lost while it waits.
- **No restrictions on a faceable relay**: every verb of every branch reaches the door, sealed and not, `relay.face` on the relay it is called through and a `peer.post` carrying a face name to it among them; both are refused on a relay not faceable. `contact.faceable` stays refused, on and off.
- A quiet face stream carries a beat each second: in 4 s with nothing to send, no gap between its writes to the relay is longer than 1.5 s.

## Faceable, end to end

`spirit/contact/faceHome/test/script.js` stands in for "did this node set a face" and "is this relay faceable", so the two lines of `spirit/server/script.js` that answer them are judged end to end: the second node testicle provides joins the face relay testicle provides by its mail, sets a face and logs in, and every call is what a page sends, `spirit.relay.face.call` (its login, `face.state` and `face.login`) at the relay's one door, `POST /spirit`, with its cookie, its Origin and json. Only the relay's mailer keeps its mail. A step that cannot run is red.

The suite starts no node and no relay. It is handed the second node the world provides, for its run from start to end, and the world's two relays: every face is set on the face relay, which keeps its mail, one after another (harbour, then stream, then mine, then the face the relay makes, then apps); the relay with no mail gives no face and is only listed beside it, as the other relay a face may not star. The relay becomes this node's through its owner.json and gets the world's key back, and the world writes its own key back into every relay each time it hands them out. After the suite the node leaves and forgets both relays and the apps it planted go. The face's own refusal of spirit.contact.faceable is judged here too. A refusal is judged by its 4xx alone.

### Requirements

- **Not faceable, no face.** `node.card`, `fs.stat`, `contact.search`, `spirit.job.create`, `fs.save` and `owner.command` from the face are all refused; no job ran, no file was written.
- **Faceable on, pressed at home: everything is back.** `contact.faceable` true at the loopback door; `owner.command` reaches the door; `fs.save` writes the file; `spirit.job.create` of an included process runs it; `/bin/sh` is still refused; `contact.faceable` from the face is refused and the relay stays faceable.
- **Faceable off takes the face away.** The node held a face on the relay; `contact.faceable` false at home; the node holds none there any more (`relay.get`'s `face.name` empty); `node.card` and the rest through it are refused; nothing ran or was written; faceable put back opens nothing: the face is gone, not hidden.
- **A relay's claim changes nothing.** A relay whose owner mark is this node's key has sent its owner's report; faceable does not come on, and `owner.command` from its face is refused.
- **A relay where this node set no face gets nothing.** A dishonest relay makes the member a face the node never asked for and logs in to it: `node.card` and `spirit.job.create` are refused 403 `no-face-here`, and faceable does not open it.

The face on the owned relay is set before the owner mark goes in (the relay restarted on its folder, as over ssh): `relay.face` on a relay that already owns the node answers no text today, a fault of its own.

### What its test must try to break

- `faceable` answering true for every relay, or never; `faceSet` answering true for every relay.
- A relay's report setting faceable back on.

### On the real stream

What a page reads from its stream, the call `spirit.relay.face.events` at `POST /spirit`, with its cookie and Origin. Faceable goes on first, since a relay not faceable gets no stream, and the stream opens with the node's file tree. Faceable: the running job, the job deleted, the bundle and the join steps arrive. From the face on the faceable relay, `contact.faceable` of another relay and of its own relay are refused and change nothing; `relay.face` through it is not refused, and the face answers at its new name. Faceable off: the node holds no face on that relay any more. Relay events are judged in `spirit/contact/faceHome/test/script.js`, on stand-ins.

## A face on a faceable relay shows every app

A face on a faceable relay shows every app of the home desktop, Text Editor and Media Viewer too. A real Chrome reads the desktop, at home and on a real face. What a face is handed is `spirit/contact/faceHome/script.js`'s, so it is judged beside it; its relay row part is in `spirit/element/search/contact/row/test/script.js`.

### Requirements

- **Text Editor and Media Viewer are switched on at home first**: they are apps of their own, not intrinsic, so a fresh node shows them only once active.
- **Not faceable, nothing**: the face draws none of the apps of the home desktop.
- **Faceable: every app the home desktop shows is on the face's**, the home's own first tile aside, named apart on each; Join among them, an app like every other.
- **An app it shows opens**: pressing Text Editor's tile throws nothing in the page.
- **Faceable off: nothing again**, on the next drawing of the desktop.

### What its test must try to break

- Faceable that shows the two apps named and misses another.
- A face on a relay not faceable that shows any app of the home desktop.
- A tile that is drawn and dies when pressed.
