# spirit/app/job/element/script.js, the app

Its test is `./job.js`. `spirit/app/jobs/` holds the Job Monitor, once in `shell/jobs/` (goal/G43.29): the same icon, `shell.mount` only, a wrapper for separate `spirit/element/` files, and intrinsic.

## Requirements

- `manifest.json` (goal/G49.32: flat, as spirit/type/object/manifest/script.js has it; what kind of app it is, its folders say): an icon, today 📋, its name Job Monitor; intrinsic; its face `element/script.js`; no `server/script.js` and no `cgi/script.js`, so the node starts nothing for it. Its folder holds `element/script.js`, no `api.js`, `data.js`, `script.js` or `client/script.js`.
- `element.js` brings the job search, `spirit/element/search/job/script.js` (goal/G43.32), and draws nothing itself: no innerHTML, no old shell helper (activateApp, callDialog, factRow).
- It registers `spirit.required.spirit.app.job.element.create(container, { open })`, which draws its element and answers `{ destroy }`; destroy empties its container.
- Its tile is there, intrinsic and on, and opens it.
- The page finds the jobs cache at `spirit/job/client/script.js`, never a data.js of the app's own.
- Q1: a job row pressed in the tile's layer opens its detail as a layer over Jobs, in the app selector's stack; its ✕ goes one step back, to Jobs.
