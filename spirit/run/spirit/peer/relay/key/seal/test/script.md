# spirit/peer/relay/key/seal/script.js — its own test

What this node knows about the relays it talks to: each relay's own public key, from its card as the reader hands it
(peer post's relayKey, which reads the relay's node card and verifies it with spirit/nodeCard, goal/G49.37, box v9),
checked against the pin (relayKeys.js). Owed since the rule *"every production script has its own test"* (goal/G47.1,
box v72). The relay's answer is planted, as the reader hands it (its key, cipher key, label and the node card built by
spirit/nodeCard), and the pin lives in a scratch folder.

- `relayKey`: answers the relay's public key. Trust on first use: a relay never met is accepted and pinned on disc. One
  fetch per run: asked again in the same process, no new ask. After a restart it asks again although the key is pinned
  (the pin-first short-circuit was backed out, 2026-09-18).
- An answer naming no key yields no key and no pin. A relay that does not answer (askKey rejects or throws) yields `''`,
  and `relayKey` never rejects. A card whose signature fails never reaches here: the reader refuses it, judged in
  `spirit/peer/post/test/script.js`.
- A relay answering another key than the pin is refused, `''`; `onKeyChanged(url, pinned, answered)` is told once;
  the pin does not move; asked again it stays refused. `onKeyChanged` throwing changes nothing, and with none given
  the refusal holds.
- The relay's cipher key lives on its contact row since goal/G49.37 (box v7 to v9), judged where the card is kept, not
  here.

## What its test must try to break

A changed key accepted, or accepted silently; a first sighting not pinned; an answer with no key taken; a fetch on every
call; the re-check skipped after a restart.
