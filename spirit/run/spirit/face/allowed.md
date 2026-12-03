GET /face/allowed

# Why /face/allowed is no file's path

On a relay, `GET /face/allowed?domain=<name>` answers 200 for a face the relay serves now and 404 for any other name. It is
answered in the relay part of `spirit/server/script.js`.

Caddy, in front of the relay, asks it before it fetches a certificate for a face's name on demand; the address is written into
Caddy's config by `bash/face-setup` (ASK_URL). Caddy can only send that plain GET, never a spirit call to the one door
`POST /spirit`, and the face's name comes only in the query, so no file can answer it: code must (box v20: "the face allowed
question stays a plain address, GET /face/allowed?domain=<name>, since Caddy can ask nothing else").

This document stands at the address's own path inside the tree (goal/G49.42; Andy: "explain all the deviations as exeptions in
documents like spirit/face/allowed.md").
