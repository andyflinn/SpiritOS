# spirit/testPermit/script.js

Signed time grants. A grant's time limit is its measured time times 1.5. The button that makes a grant may show anywhere; what cannot be faked is the signature.

`make(row, privateKey)` makes a grant for one check: its suite, title and code hash (`testHash`, the reporter's hash of the check's body), its measured `ms`, `grantMs` its ms times 1.5, `at`, and a signature over all of them. `put(grant, runRoot)` writes it into the repo's testPermits.json, beside owner.json (written on the first grant), replacing an earlier grant for the same check. `grantFor(suite, title, testHash, runRoot)` answers a check's granted ms, or 0: only a grant whose signature verifies against the repo owner's key in `spirit/repo/owner.json`, and whose code hash is the check's now, counts. A grant signed by another key, edited after signing, or for a check whose code changed counts for nothing.

The reporter gives a check the longer of its grant and 1.5 times its best time. The testicle verb `permit` makes, writes, commits and pushes a grant on the owner's node alone.

Its test is `./script.js`: a tree of its own in the system temp folder, its owner and a second key made there, removed after.
