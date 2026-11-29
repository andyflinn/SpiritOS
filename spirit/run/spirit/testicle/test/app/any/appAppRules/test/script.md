# The app app rules module

goal/G49.27, step 2b. Its test is `./script.js`; the module is `../script.js`, the part "the app app" (appApp) of the old app -general runner of spirit/test/ and the two checks "no app is a shell any more" that stood after it at that file's top level, moved into a rule module, its runner now `spirit/testicle/run/none/script.js`.

The box: *"Each module has its own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red."*

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- On a planted git tree with no `spirit/app/appSelector.js`, *"the shell app, spirit/app/appSelector.js and spirit/app/appSelector/ are gone"* is green; with one, red.

- No app manifest carries `shell.true` (goal/G49.4): an old `<name>.json` keeps `shell.mount` and `shell.tile`, and a new-format
  `manifest.json` (goal/G49.29, box v15; goal/G49.32) holds no `shell` at all. Every manifest of the tree is judged, with no
  count of the apps. Planted: an old one with mount and tile and a new one with no shell keep it; an old one with `shell.true`,
  and a new one with a `shell`, are red.
