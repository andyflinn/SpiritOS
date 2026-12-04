# The app app rules module

goal/G49.27, step 2b. Its test is `./script.js`; the module is `../script.js`, the part "the app app" (appApp) of the old app -general runner of spirit/test/ and the two checks "no app is a shell any more" that stood after it at that file's top level, moved into a rule module, its runner now `spirit/testicle/run/none/script.js`.

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- On a planted git tree with no appSelector.js at the top of its `spirit/app/`, *"the shell app, spirit/app/appSelector.js and spirit/app/appSelector/ are gone"* is green; with one, red.

- No app manifest carries a shell (goal/G49.4; goal/G49.29, box v15; goal/G49.32): a `manifest.json` holds no `shell` at all.
  Every manifest of the tree is judged, with no count of the apps. Planted: one with no shell keeps it, one with a `shell` is red;
  a folder of the old format, its `<name>.json` carrying `shell.true`, is no manifest and is not judged (goal/G49.38).
