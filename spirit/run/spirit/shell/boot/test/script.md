# spirit/shell/boot/script.js

The face's boot. It and the rest of the face's files are in spirit/shell/, each asked and served at its own run path; there is
no address map (serveCommon's PAGE_FILES and pageFile). spirit.js loads it on a face page. It boots only itself, the stream,
its parts and the shell the node names. It loads no face apps of its own.

## Where it lives

- `spirit/shell/boot/script.js` is there; `face/shell.js` is not, nor any other file of face/: `spirit/shell/seal/script.js`,
  `spirit/shell/face.css` and `spirit/shell/favicon.svg` are there instead, with face.html, shell.css and
  ghost.svg (there is no index.html), and spirit.js is in spirit/; none of them is at the run root or in shell/.
- There is no `shell/login/` and no login.json: the login is spirit.faceLogin, in spirit.js, no app.
- spirit.js loads `spirit/shell/boot/script.js` on a face page (its FACE list): at home from the node; on a face, logged in, over the
  link spirit.js made.
- face.html names `/spirit/script.js` and `/spirit/shell/favicon.svg` by their own paths, and no sheet: boot.js, shell.css,
  face.css and every other part of the shell come from the home node over that link.
- boot names no old `face/` path and no login app. (The relay's routes `/face/allowed`, `/face/call`, `/face/file`,
  `/face/stream` and `/face/api` are routes, not files, and stay.)

## What it loads

- Only what it runs itself: the paths of components in its code are spirit.js's own libraries, the sheets (`shell.css`,
  `shell/face.css` last), the file tree's row element, and a branch's interface, `spirit/<branch>/api.js`,
  which brings its data (every api.js requires its companion data.js): the job branch's, for the
  jobs it streams. No other spirit/element element. There is no navigation wrapper: nothing opens as a page.
- Join is an app: boot does not load it.
- boot, the seal, the sheet, the icon and the Join app (`spirit/app/join/`) whole are core.

## The shell the node names, and no desktop of its own

- boot solves transport issues only, then loads whichever shell the node has configured: it asks
  `node.shell({ at })` (home or face) and loads `spirit/app/<name>/<name>.js`, the RULE being that a shell must be able
  to replace itself.
- No desktop of its own: no drawDesktop, readFace, listApps, openApp, loadApp or serverUp.
- No link and no relay login of its own: `spirit.faceLink` and `spirit.faceLogin` are spirit.js's.
- Join decides where it stands itself, not the shell: boot works out no join step.

## No icon table on the face

- There is no iconIndex.js (an icon table) and no chatLog.js in the client.
- boot loads neither and names no icon table: a step's icon and a manifest's icon are drawn as the glyph they are.
- Every app manifest names its icon as the glyph itself, never a key.

## When the face is not connected

- The red tag (`app-offline` in face.html) shows while the face is not connected and says why after `not connected: `: no bytes came for 5 s, the stream was ended from the other side, the error of a failed open, the relay refused the stream (with its words), or a call to the home node was answered 503 or 504. It hides on the next line the stream brings.

## What its test must try to break

- A desktop, a link or a join step of boot's own.
- An old face/ path left in boot, spirit.js or face.html.

- boot.js keeps no stream loop of its own: it reads no stream body and fetches no /face/stream itself.
- On a sealed face stream one sealed line may hold several events, one per line inside it: boot.js opens it once and hands on each.
