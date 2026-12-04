# spirit/app/contact/element/script.js

Contacts in `spirit/app/contact/`, as Andy sees it (goal/G43.14). Its test is `./contact.js`: the tree read as it is, then a real node on a lab node reset to the files under test (goal/G47.3), and real clicks in a real Chrome on the appSelector, made as the shell app (`spirit/element/script.js`) makes it, on the face shell Andy uses, `/face.html`.

Andy: *"the new contact app will be exactly the same as the old, merely placed where it now belongs."*

## Requirements

### The renames

- The old contacts element folder is gone, and `spirit/element/search/contact/` holds `list.js` and `row.js`. No code names the old folder.
- `shell/contacts/` is gone, and `spirit/app/contact/element/script.js` is there. No code names `shell/contacts`.
- `manifest.json` (goal/G49.32: flat, as spirit/type/object/manifest/script.js has it; what kind of app it is, its folders say): an icon, today 🪪 (an icon; which one is Andy's and not tested, goal/G47.1), label Contacts, intrinsic true; its face `element/script.js`; no `server/script.js` and no `cgi/script.js`, so the node starts nothing for it.

### Always on

- Its tile is in the appSelector with nothing pressed.
- Its detail in the appSelector shows no Activate and no Deactivate.
- `app.active` with false leaves its tile there.

### The same app

- Its tile opens the app, and under 📡 Relays the contact a fresh node knows, its relay, is listed (the app opens on People,
  which shows no relay: goal/G47.4, box v29).

### The peer counters are gone

- No row of `contact.search`, and not `contact.get`, carries `unansweredInbound`, `inboundPerDay` or `outboundPerDay`.
- A contact's detail opened from the app shows none of them.

Nothing throws on the page.

## Not judged here

- The core rule for `spirit/app/` (`../../../fs/coreFiles/test/script.md`), and the always-on rule in the node (`../../../test/app.md`, `../../../test/appServerMount.md`).
- `spirit/state/peerStats/`, deleted by hand on each node.
