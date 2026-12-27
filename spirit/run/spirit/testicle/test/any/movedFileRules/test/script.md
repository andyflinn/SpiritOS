# The moved file rules module

goal/G49.27. Its test is `./script.js`; the module is `../script.js`, its checks moved from the one general rules module (the old generalRules module, split by topic: *"the 191 checks of today's general file are split by topic into such modules; a new standard is a new folder, not a longer file"*).

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- Given no file, on a planted run whose `spirit/app/manager/script.js` holds `function createApp(`, *"spirit/app/manager/script.js is the manager: it holds createApp"* is green; without it, red.
- The two jobs are testicle's (goal/G49.60, issue 1: *"spirit.app.publishdata -> spirit.app.testicle.job.publishdata"*, *"spirit.app.cognitive.job.identifyDocStaleness -> spirit.app.testicle.cognitive.job.gaps"*): `spirit/app/testicle/job/publishdata` holds its `script.js`, `manifest.json`, `cgi/script.js` and `client/script.js`; the gaps run is testicle's own since goal/G49.75 (Andy: *"GAPS will be run by testicle itself AND NOT BE A MOTHERFUCKING JOB"*): `spirit/app/testicle/gaps` holds its `script.js` and `cognitive/job/gaps.json`, and `spirit/app/testicle/cognitive` is gone; the old app folders publishdata and cognitive are gone.
- spirit.js and the app server's script require the process job by its path as it stands, `spirit/job/processjob/script.js`, all lower case: a planted spirit.js that requires it so keeps the rule, one that spells it processJob is red.
