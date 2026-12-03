GET /

# Why "/" is no file's path

"/" names no file, so the servers choose what it is (goal/G43.30; Andy: "make face.html the default for \"/\""):

- At the node's and the relay's own address, "/" is `run://index.html` when the owner has put one there, so a relay owner can
  publish a plain website of their own (box v16), and otherwise the face page, `spirit/shell/face.html` (goal/G49.42; Andy:
  "i'd add a run://index.html check to allow a user to override spirit/shell/face.html").
- At a face's host, `<face>.<face domain>`, "/" is always the face page, `index.html` or not (Andy: "the face-subdomains have
  a fixed \"/\" handling. nothing else....").

The face page stays reachable at its own path, `/spirit/shell/face.html`, whatever "/" serves. Every other GET is the file at
that path, through the one static route, `serveStatic` in `spirit/server/script.js`; `/face/allowed` is explained in
`spirit/face/allowed.md`, the debug addresses in `spirit/DEBUG/route.md`.
