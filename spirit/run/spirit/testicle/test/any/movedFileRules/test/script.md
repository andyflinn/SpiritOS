# The moved file rules module

Its test is `./script.js`; the module is `../script.js`. A new standard is a new rule module folder, not a longer file.

Each module has its own test, planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Given no file, on a planted run whose `spirit/app/manager/script.js` holds `function createApp(`, *"spirit/app/manager/script.js is the manager: it holds createApp"* is green; without it, red.
- The publishdata job is testicle's, `spirit.app.testicle.job.publishdata`: `spirit/app/testicle/job/publishdata` holds its `script.js`, `manifest.json`, `cgi/script.js` and `client/script.js`. The gaps run is run by testicle itself and is no job: `spirit/app/testicle/gaps` holds its `script.js` and `cognitive/job/gaps.json`, and `spirit/app/testicle/cognitive` is gone; the old app folders publishdata and cognitive are gone.
- spirit.js and the app server's script require the process job by its path as it stands, `spirit/job/processjob/script.js`, all lower case: a planted spirit.js that requires it so keeps the rule, one that spells it processJob is red.
