# The app app rules module

Its test is `./script.js`; the module is `../script.js`, the part "the app app" (appApp) of the app general rules and the two checks "no app is a shell any more", run by `spirit/testicle/run/none/script.js`.

The test plants a tiny script breaking a rule and one keeping it, so a module that passes everything is red.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- On a planted git tree with no appSelector.js at the top of its `spirit/app/`, *"the shell app, spirit/app/appSelector.js and spirit/app/appSelector/ are gone"* is green; with one, red.

- No app manifest carries a shell: a `manifest.json` holds no `shell` at all.
  Every manifest of the tree is judged, with no count of the apps. Planted: one with no shell keeps it, one with a `shell` is red;
  a folder of the old format, its `<name>.json` carrying `shell.true`, is no manifest and is not judged.
