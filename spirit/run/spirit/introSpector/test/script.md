# No branch writes its folder, a core file least of all

Its test is `./script.js`: a real node on a scratch copy of the tracked files, asked as the owner at its own loopback
door, the desk app turned on for it.

No branch carries owner-only FS verbs: `spirit.fs` is the path to all files, so a branch's files are written through
`spirit.fs` alone, behind `fileWritable`, and no branch can overwrite an api.js or app code.

## Requirements

- No branch of the node's tree holds an `FS.` verb.
- `<branch>.FS.saveFile` and `<branch>.FS.deleteFile` on a core file of its folder (`spirit/contact/script.js`,
  `spirit/app/script.js`, `spirit/app/desk/manifest.json`, an app's own json being core whatever it says) are refused, and the
  file is left as it was.

## What its test must try to break

- An FS verb left on a branch.
- A core file changed through a branch.
