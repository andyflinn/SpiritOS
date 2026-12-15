# spirit/app/testicle/pages — the mount page

goal/G49.60, issue 14. Andy: *no hook; the page is a file*. It takes the place of `spirit/DEBUG`. Its test is `./script.js`; the module is `../script.js`.

## Requirements

- The module hands out `url` and nothing of the old route.
- `url(port, module)` gives `http://127.0.0.1:<port>/spirit/app/testicle/pages/mount.html?module=<module>`. It answers `null` for a port that is not a positive integer, and for a module that climbs, is encoded, has a part outside letters, digits, underscore, dot and dash, is not under `spirit/`, or is empty or not a string.
- `mount.html` is a plain file in testicle. It holds a mount-box, the spirit script and the shell style, reads its module from its query, and names no module of its own. It accepts only a spirit path of letters, digits, dot, dash, underscore and slash, and holds that test itself.
- The route `/DEBUG/` is gone: no folder `spirit/DEBUG`, no DEBUG script named by the core server. The module names neither, and holds no handle, forward or hook of its own.

### What its test must try to break

On a held lab node: the mount page is served as 200 text/html and `/DEBUG/` answers nothing; a page opened with a module mounts it and reports mounted; a module with no file, or one that climbs out of `spirit/`, reports failed.
