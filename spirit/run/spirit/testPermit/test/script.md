# spirit/testPermit/script.js

goal/G49.75, the box section "Signed time grants" (Andy, 2026-12-24: *"shape agreed. build it. test it."*; *"the formula for those grants: timelimit = masured x 1.5, and it constitutes a ruling as such"*; *"the button can show anywhere, it's the signature that can only be faked by severe, criminal cheating"*).

`make(row, privateKey)` makes a grant for one check: its suite, title and code hash (`testHash`, the reporter's hash of the check's body), its measured `ms`, `grantMs` its ms times 1.5, `at`, and a signature over all of them. `put(grant, runRoot)` writes it into the repo's testPermits.json, beside owner.json (written on the first grant), replacing an earlier grant for the same check. `grantFor(suite, title, testHash, runRoot)` answers a check's granted ms, or 0: only a grant whose signature verifies against the repo owner's key in `spirit/repo/owner.json`, and whose code hash is the check's now, counts. A grant signed by another key, edited after signing, or for a check whose code changed counts for nothing.

The reporter gives a check the longer of its grant and 1.5 times its best time. The testicle verb `permit` makes, writes, commits and pushes a grant on the owner's node alone.

Its test is `./script.js`: a tree of its own in the system temp folder, its owner and a second key made there, removed after.
