# spirit/type/object/plainText/test/script.js

The test of `spirit/type/object/plainText/script.js`, and of no other module.

plainText is the one reply type the agent app owns (Andy, goal/G49.75, 2026-12-25: *"IT just wraps the motherfucking model reply into a json object, and the fucking plaintext reply type is the ONLY reply typle known/owned by the fucking agent app"*): {text}, the model's reply as it came. A run naming it as its replyType gets the reply wrapped so; any other replyType is the caller's.

The checks: it loads; its one member is text; a text passes, an empty one and its default too; no text, a text that is no string or an unnamed member is refused.
