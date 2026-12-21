# spirit/testicle/test/any/childRules/test/script.js

The test of `childRules`, the general rule that a suite starts a child node only through `spirit/testicle/child` (cw, goal/G49.75; Andy: *"hand-rolling SHIT in 100 copies"*).

- It judges suites outside `spirit/job`; the job system's own suites, whose subject is starting processes, and product scripts are not judged.
- A suite whose code writes `command: process.execPath`, spaced any way, is red. The text inside a string and a comparison with `process.execPath` are not launches.
- Handed a suite, it judges that suite; handed a product script, that script's suite, as testicle hands out scripts; handed none or `spirit/script.js`, every suite in the tree.
