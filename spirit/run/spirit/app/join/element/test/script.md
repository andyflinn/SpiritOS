# spirit/app/join/element/script.js

The Join app (goal/G43.26; Andy: *"JOIN IS A FUCKING APP"*): a wrapper mounted the new shell's way, as Info is. All of
Join is joinList (`spirit/element/joinList/script.js`, tested in `spirit/element/joinList/test/script.js`, which draws the steps); its
steps are its manifest's, `join.json`.

    spirit.required.spirit.app.join.element.create(container, {}) -> { destroy() }

Its test is `./join.js`, on a bare window: joinList is a stand-in put on the page only once the app requires it.

## Requirements

- **Icons are glyphs** (goal/G41.1): `join.json` names every step's icon as the glyph itself, and its own icon
  (`identity.icon`) too; no key into a table, and join.js names no icon table (`iconIndex`, `ICON`).
- It places itself at `spirit.required.spirit.app.join.element`; no `spirit.shell.activateApp`, the old shell's way.
- It requires `spirit/element/joinList/script.js` and nothing else, empties its container and makes joinList in it.
- Destroy destroys joinList and empties its container; destroyed before joinList loads, nothing is made.
- joinList refused, it says its error, `spirit/element/joinList/script.js could not be loaded: <reason>` (goal/G49.75: a use finding its part's error writes the error's message in its place).

## What its test must try to break

- A step icon given as a key, drawn as nothing.
- A wrapper that draws or asks anything of its own, or mounts through the old shell.
- joinList made after destroy.

## Join in the new format (goal/G49.37)

The box: *"join is intrinsic, as join.json says, and an intrinsic app holds nothing but its face (G49.30's rule)"*. Judged from
the run folder, so this suite says the same wherever it stands:

- `join.json` moved to `manifest.json`, icon ✉️, label Join, intrinsic true, and nothing else; no `join.json` left;
- `element.js` moved to `element/script.js`, its test with it;
- its manifest holds no steps: they are the join list's own, judged in `spirit/element/joinList/test/script.js`;
- `spirit.isAppPath` takes it for a new-format app, and it holds no script but its face;
- no production file names its old paths.

The face judged is `element/script.js` once it is there, `element.js` before; the manifest `manifest.json`, `join.json` before.
