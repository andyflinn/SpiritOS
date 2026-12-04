# Bones — identity vs perception (lab only)

Kept for the identity-vs-perception thinking it records. For how labMaster
works see [design/cleanup/2026-09-11-labmaster.md](../../../design/cleanup/2026-09-11-labmaster.md).
(labPopulate, which built a lab world in one command, went
in goal/G43.23.)

Not spirit-3. Not pretty UI.

## What this pack is

- `spirit/run/spirit/contact/script.js` — the private contacts book on a personal node, rows of the one table `contact` in `node.db` (goal/G40.11; goal/G49.43)
- the identityPerception test — two johns as two keys; captions stay local (deleted in the KILL! commit e9c6cb8c)
- labMaster — sticks, not a new framework

## Unit test

None since the identityPerception test went (KILL! commit e9c6cb8c).

## labMaster (laptop)

```
node lab/labMaster.js
```

Panel: `http://127.0.0.1:65420` (`LAB_MASTER_PORT` names another; the harness uses 45420).

The idea, in lab terms: one lab relay and four avatars (annie, john-a,
john-b, jim). Peers are keyed by public key: two avatars may both carry the
public label `john` and are still two keys; annie's own captions for them
(`lovelyJohn` / `john-work`) are her `myLabel`s and never leave her node.
A relay's owner is written at install (`spirit/state/owner.json`,
goal/G16.8), and every other claim needs an invite the owner mints.
