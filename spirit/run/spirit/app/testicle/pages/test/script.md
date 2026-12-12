# spirit/app/testicle/pages/script.js — its own test

What takes the place of spirit/DEBUG (goal/G49.60, issue 14): testicle serves the pages to its browser job and forwards the page's calls to the lab node.

- `address(url)` reads `/page/<module>/mount.html` as the module; a climbing, encoded or odd path, the old `/DEBUG/` addresses and any other address give null.
- `mountPage(module)` is the bare page the old generator made: a `mount-box`, `/spirit/script.js`, the shell style, the module file mounted once with `spirit.startPage()` and `create(box)`.
- `handle(request, slots)` answers `{status, type, body}`: the mount page of a module (200; 404 when the module has no file), a call to `/lab/<slot>/spirit` forwarded as sent to the node of that held slot, and the answer given back as it came. A free slot, or one not in the lab object, answers 404 and forwards nothing.
- It answers this machine only: another address or a forwarded header is refused 403, page or call.
- Any other address is not its own: it answers null.
- The lab node itself stays closed to every origin and runs without debug mode: the lab module's test.
- The names, the `/page/` and `/lab/` addresses and the request shape `{method, url, headers, remoteAddress, body}` are this test's suggestion.
