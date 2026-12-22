# spirit/testicle/loadProbe/test/script.js

The test of `spirit/testicle/loadProbe/script.js` (its contract: `../script.md`), and of no other module.

It takes a lab tree (headLessChrome's `scratchTree`), plants ten scripts under `spirit/zz/` (one clean, one that throws, one that ends the process,
one that puts a name on the global object and on `process`, one that puts a name on the global object only in a timer after it loaded, one that prints, one that leaves a timer, one that opens a
connection, one that writes a file beside `spirit/`, one that hands back a promise) and hands each to `spawned`, one after
the other, so a file one writes is not seen by another's load. Each fact is checked on the script made to show it, and
the clean one shows none of them.
