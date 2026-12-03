GET /, GET /face/allowed

# Why these two addresses are no file's path

## "/"

"/" names no file, so the servers choose what it is (goal/G43.30; Andy: "make face.html the default for \"/\""):

- At the node's and the relay's own address, "/" is `run://index.html` when the owner has put one there, so a relay owner can
  publish a plain website of their own (box v16), and otherwise the face page, `spirit/shell/face.html` (goal/G49.42; Andy:
  "i'd add a run://index.html check to allow a user to override spirit/shell/face.html").
- At a face's host, `<face>.<face domain>`, "/" is always the face page, `index.html` or not (Andy: "the face-subdomains have
  a fixed \"/\" handling. nothing else....").

The face page stays reachable at its own path, `/spirit/shell/face.html`, whatever "/" serves.

## "/face/allowed"

On a relay, `GET /face/allowed?domain=<name>` answers 200 for a face the relay serves now and 404 for any other name. Caddy,
in front of the relay, asks it before it fetches a certificate for a face's name on demand; its address is written into
Caddy's config by `bash/face-setup` (ASK_URL). Caddy can only send that plain GET, never a spirit call to the one door, and
the face's name comes only in the query, so no file can answer it: code must (box v20: "the face allowed question stays a
plain address, GET /face/allowed?domain=<name>, since Caddy can ask nothing else").

Every other GET is the file at that path, through the one static route, `serveStatic` in `spirit/server/script.js`.
