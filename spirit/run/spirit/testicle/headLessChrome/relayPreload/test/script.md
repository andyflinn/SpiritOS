# spirit/testicle/headLessChrome/relayPreload/script.js

What a scratch relay's own process does before the one server starts (goal/G49.27): headLessChrome starts
`node -r <the lab tree's copy of this file> spirit/server/script.js --relay`, so all it loads is that tree's, through that tree's
spirit object, and headLessChrome loads no module of another tree (Andy: *"SPECIFY PRECISELY WHY spirit/testicle/<tools>
cannot follow product rules"*). What is asked comes in `SPIRIT_SCRATCH_RELAY`. Its test is `./script.js`.

- **`asked()`** answers what `SPIRIT_SCRATCH_RELAY` asks, and takes it out of the environment.
- **Nothing asked:** `preload()` does nothing and answers false (the classifier loads every script).
- **A plain relay, `{ debug }`:** preloaded, the spirit object's DEBUG is as asked, on or off.
- **A relay with faces, `{ faces, domain }`:** the relay the process makes is hooked: its mail is kept and told, each member is
  seated by the relay's own join, its face set and logged in by its mailed token, and `{ ready: { relayKey, members } }` is
  told, each member with its session and its host `<name>.<domain>`.
