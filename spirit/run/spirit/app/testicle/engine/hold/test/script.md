# Who holds a red script

goal/G49.75. The module is `../script.js`, its test `./script.js`. Testicle's verb script.hold decides with it whether a hold is taken, answered, refused or cleared; the verb itself checks the script and writes the row. The engine's own suite checked these through a second testicle; Andy, 2026-12-23, Q52: *"yes"* to checking the engine's rules directly.

`decide({ by, since, red, asker, holder, now })`: `by` and `since` the row's holder and when it was taken, `red` whether the script holds a current red, `asker` the key asking, `holder` the holder asked for (left out to ask who holds it). It answers what the verb does:

- A hold stands while its script holds a red and for `HOLD_MS`, an hour, from when it was taken; one past the hour, or of a script with no red left, has expired: `clear` is true, the verb clears it from the row.
- A script with no red: refused `no-current-red`.
- Asked without holder: a standing hold answers its holder; none answers ""; the holder asking clears its own hold and is answered "".
- Asked with a holder that is not the asker: refused `not-the-asker`.
- Asked by the asker while another's hold stands: refused `held`, with who holds it and since when.
- Otherwise `take`: the asker holds it from now, an expired hold taken over.
