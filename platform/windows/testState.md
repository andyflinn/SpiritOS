# Test state: windows

- `spirit/relay/processor/script.js`: 17 reds, the worst `spirit/relay/processor/test/script.js` a link to http://127.0.0.1.evil.com/face.html is refused and no mail is sent, as its host only begins with 127.0.0.1 (severity 0.8)
- `spirit/app/script.js`: 1 reds, the worst `spirit/app/test/script.js` each verb is one the node mounts for the app BRANCH in spirit/server/node/script.js, with the same arguments (severity 0.7)
- `spirit/element/panel/script.js`: 1 reds, the worst `spirit/element/panel/test/script.js` after a reload Files opens with no words (severity 0.7)

**Written Tuesday, December 1, 2026, 15:13 UTC by publishData at `a41700170`, from this node's testicle.db; no suite was re-run.**

622 tests, 603 green, 19 red.

## Red

- ❌ `spirit/app/script.js` `spirit/app/test/script.js` each verb is one the node mounts for the app BRANCH in spirit/server/node/script.js, with the same arguments (severity 0.7, 2026-11-28T11:29:16.447Z)
- ❌ `spirit/element/panel/script.js` `spirit/element/panel/test/script.js` after a reload Files opens with no words (severity 0.7, 2026-11-29T17:41:04.407Z)
- ❌ `spirit/relay/processor/script.js` `spirit/relay/processor/test/script.js` a link to http://127.0.0.1.evil.com/face.html is refused and no mail is sent, as its host only begins with 127.0.0.1 (severity 0.8, 2026-11-29T07:49:51.146Z)
- ❌ `spirit/relay/processor/script.js` `spirit/relay/processor/test/script.js` a link to http://127.0.0.1:1@evil.com/face.html is refused, no mail sent: a user and password before an @, the site evil.com (severity 0.8, 2026-11-29T07:49:51.158Z)
- ❌ `spirit/relay/processor/script.js` `spirit/relay/processor/test/script.js` a link to http://127.0.0.2:65432/face.html is refused, no mail sent: another loopback address, not exactly 127.0.0.1 (severity 0.8, 2026-11-29T07:49:51.186Z)
- ❌ `spirit/relay/processor/script.js` `spirit/relay/processor/test/script.js` a link to http://evil.com/?http://127.0.0.1:65432/ is refused, no mail sent: 127.0.0.1 only in the query, the site evil.com (severity 0.8, 2026-11-29T07:49:51.198Z)
- ❌ `spirit/relay/processor/script.js` `spirit/relay/processor/test/script.js` a link to http://evil.com/face.html is refused and no mail is sent, as the host is another site (severity 0.8, 2026-11-29T07:49:51.119Z)
- ❌ `spirit/relay/processor/script.js` `spirit/relay/processor/test/script.js` a link to http://localhost:65432/face.html is refused and no mail is sent, as the host is not exactly 127.0.0.1 (severity 0.8, 2026-11-29T07:49:51.107Z)
- ❌ `spirit/relay/processor/script.js` `spirit/relay/processor/test/script.js` a link to http://user@127.0.0.1:65432/face.html is refused, no mail sent: a user name before an @, even on 127.0.0.1 (severity 0.8, 2026-11-29T07:49:51.170Z)
- ❌ `spirit/relay/processor/script.js` `spirit/relay/processor/test/script.js` a link to https://127.0.0.1:65432/face.html is refused and no mail is sent, as the scheme is not exactly http (severity 0.8, 2026-11-29T07:49:51.094Z)
- ❌ `spirit/relay/processor/script.js` `spirit/relay/processor/test/script.js` a scratch relay comes up with its mail kept (severity 0.7, 2026-11-29T07:49:51.046Z)
- ❌ `spirit/relay/processor/script.js` `spirit/relay/processor/test/script.js` asked with the member's own email, the relay mails a login (severity 0.2, 2026-11-29T07:49:51.211Z)
- ❌ `spirit/relay/processor/script.js` `spirit/relay/processor/test/script.js` the link a node sends, http://127.0.0.1:65432/face.html?app=join, is mailed (severity 0.2, 2026-11-29T07:49:51.061Z)
- ❌ `spirit/relay/processor/script.js` `spirit/relay/processor/test/script.js` the login mail does not write out the face's address (severity 0.2, 2026-11-29T07:49:51.300Z)
- ❌ `spirit/relay/processor/script.js` `spirit/relay/processor/test/script.js` the login mail holds no link (severity 0.8, 2026-11-29T07:49:51.274Z)
- ❌ `spirit/relay/processor/script.js` `spirit/relay/processor/test/script.js` the login mail says where to paste the token: into the Log in field of the face, opened by its address and never from a link (severity 0.2, 2026-11-29T07:49:51.238Z)
- ❌ `spirit/relay/processor/script.js` `spirit/relay/processor/test/script.js` the same link with no port is mailed (severity 0.2, 2026-11-29T07:49:51.081Z)
- ❌ `spirit/relay/processor/script.js` `spirit/relay/processor/test/script.js` the token stands on a line of its own (severity 0.2, 2026-11-29T07:49:51.226Z)
- ❌ `spirit/relay/processor/script.js` `spirit/relay/processor/test/script.js` the token, pasted into the Log in field, logs in (severity 0.2, 2026-11-29T07:49:51.315Z)
