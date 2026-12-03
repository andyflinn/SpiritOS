GET /DEBUG/

# Why the debug addresses are no file's path

While the node or relay runs in debug mode, and only for a request from this machine (a request Caddy passed on counts as
outside), `spirit/DEBUG/script.js` answers the addresses under `/DEBUG/` (goal/G41.19; Andy: "DEBUG.js gets only loop-back
requests, and none with non-loopback headers"):

    /DEBUG/<path>/<module>/<generatorScript>.<ext>

A generator script in `spirit/DEBUG/` (`garbageArguments`, `headLessBrowser`) makes the answer for the module the address
names, such as the bare mount page the browser rules load an element on. With no such generator, it serves the file the
address names without `/DEBUG`, if that file sits inside a `test/` folder. Anything else is not its own and goes on as any
other address.

These pages are made, not stored, so no file stands behind the address. With debug off, or from any other machine, nothing
under `/DEBUG/` is answered by it.
