# spirit/app/testicle/pages — the mount page

goal/G49.60, issue 14. Andy: *no hook; the page is a file*. It takes the place of the old DEBUG folder of spirit. Its test is `./script.js`; the module is `../script.js`.

## Requirements

- The module hands out `url` and nothing of the old route.
- `url(port, module)` gives `http://127.0.0.1:<port>/spirit/app/testicle/pages/mount.html?module=<module>`. It answers `null` for a port that is not a positive integer, and for a module that climbs, is encoded, has a part outside letters, digits, underscore, dot and dash, is not under `spirit/`, or is empty or not a string.
- `mount.html` is a plain file in testicle. It holds a mount-box, the spirit script and the shell style, reads its module from its query, and names no module of its own. It accepts only a spirit path of letters, digits, dot, dash, underscore and slash, and holds that test itself.
- The route `/DEBUG/` is gone: no DEBUG folder under spirit, no DEBUG script named by the core server. The module names neither, and holds no handle, forward or hook of its own.

### What its test must try to break

On a held lab node: the mount page is served as 200 text/html and `/DEBUG/` answers nothing; a page opened with a module mounts it and reports mounted; a module with no file, or one that climbs out of `spirit/`, reports failed.

## The report tells the classifier what it needs (goal/G49.70)

The classifier loads each script once, on this page, and classifies from that load, so the report says what the classifier read from a page of its own:

- `required`, true once spirit.requireScript of the module has answered; `exposed`, the names the script hands out, sorted, empty when it hands out nothing; `loadErrors`, the messages of the errors the page heard while the module loaded.
- A mounted element says it was required and names create among what it hands out, with no load error.
- A script that is no element says it was required and names what it hands out, though the mount failed.
- A script that throws while it loads holds that error among its load errors and hands nothing out.
