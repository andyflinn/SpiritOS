# spirit/nodeSettings/script.js — its own test

What the owner has decided about their own node, in `spirit/state/node.json`: the node owner can cap the shadow-roll by
disc space, and a ceiling like available RAM, taken from the startup configuration, is a constant to the governor. Read
once at startup and never written by the node: an owner's bound, not a lever. Each test writes `node.json` into a
scratch home of its own.

- `filePath` is `<home>/spirit/state/node.json`.
- `DEFAULT_CACHE_MAX_MB` is 20 (20 MB, about 10 JPEG images from a modern cell phone), `MIN_CACHE_MAX_MB` 1.
- `load`: no file is the defaults, no problem, and no file written; the owner's number obeyed; below the floor raised
  to it and said; zero, negative or not a number is the default and said; not JSON is the defaults and said; a field it
  does not read is no problem; read once per home, and two homes kept apart.
- `cacheMaxBytes`: the megabytes as 1024 x 1024 bytes.
- The owner's `node.json` is never written, byte for byte.

## What its test must try to break

A node that writes its owner's file (it would become a lever); a floor refused instead of raised; a bad file that
crashes the boot; settings read again mid-run, or shared between homes.
