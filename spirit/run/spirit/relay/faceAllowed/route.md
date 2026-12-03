GET /spirit/relay/faceAllowed

# Why this address is no file's path

Caddy, in front of a relay, fetches a certificate for a face's name on demand. Before it does, it asks one fixed address
whether the name is a face the relay serves now, adding the name as `?domain=<name>`, and reads 200 or 404. Caddy can only
send that plain GET; it cannot wrap the question as a spirit call to the one door `POST /spirit`.

Since the address is always the same and only the query names the face, no file can answer it: code must. So it is an
exception to "a GET is the file at that path", and it stands at the path of the folder that answers it,
`spirit/relay/faceAllowed/`, inside the spirit namespace (goal/G49.42; Andy: "no collision allowed").

On a node that is no relay the same address is simply a file that does not exist: 404.

The address Caddy asks is written into its config by `bash/face-setup` (ASK_URL).
