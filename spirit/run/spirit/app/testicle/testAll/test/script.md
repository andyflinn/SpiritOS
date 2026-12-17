# spirit/app/testicle/testAll/test/script.js

The test of `spirit/app/testicle/testAll/script.js` (goal/G47.6, box point 5: *"npm test points at a product test-all: one command
that runs every suite through testicle's queue on a fresh checkout and fails when anything is red."*; cw: *"testAll.js, in
testicle's own folder ... npm test runs it."*).

- `npm test` runs `spirit/run/spirit/app/testicle/testAll/script.js`.
- The file is there.
- Judged in minutes, not on the whole tree: in the tree of the node its runner provides (goal/G49.70), planted through spirit/testicle/planter and put back after, one planted script whose own
  suite holds and one whose own suite fails. testAll given both exits other than 0; given the holding one alone, it exits 0.
- testAll starts a world, a node and a browser handed to the suites, only when a suite it runs requires the lab tool,
  spirit/testicle/headLessChrome; the planted two need none, the slider's suite needs one (goal/G49.70: a world costs most of
  the 30 s of a check on Windows, and on a plain suite it was all waste).

Given scripts it runs only their own suites; given none, every suite of the tree (cw and wsl, 2026-11-18: the red judges the
exit code, not the general rules a planted two-line file would fail). It runs them with testicle's own selection and
runner, started by testAll itself; no live node is needed. How is the builder's.
