# spirit/testicle/test/any/labCallRules/script.js

The general rule that no product script posts to a node itself (goal/G49.75). A script asks a node on this machine through labCall, the one function in testicle's tool spirit/testicle/headLessChrome/script.js that posts to a node. labCall is TEMPORARY: it goes when peerPost reaches LAN nodes, and this rule goes with it.

## Requirements

- A product script (one whose folder is not test) that posts to `/spirit` with a fetch of its own is red, whether to a base of its own or to its page's own origin.
- Free: the core's doors, spirit/script.js and spirit/shell/boot/script.js, and the post inside the function labCall of spirit/testicle/headLessChrome/script.js. Any other post in that tool is red, and a function named labCall anywhere else is no door.
- Free, for now (Andy, Q2: *"recommendation accepted. FOR NOW."*): the three stream reads, which labCall, answering once, cannot carry. These are spirit.subscribe in spirit/testicle/jobStream/script.js, and spirit.subscribe and spirit.relay.stream in spirit/app/testicle/job/publishdata/measure/script.js. The same post anywhere else, or another verb in those scripts, is red.
- Only code is read: a fetch inside a string, such as page code a test plants, is no post. A fetch of a node's root (`/`) is no post to /spirit.
- Run with no script, it judges every product script of the tree; handed one, that script alone.

## Its test

`./script.js`: posts planted as text, at a base of the script's own and to the page's origin, are red; the same text at the core's doors is free; in headLessChrome the post inside labCall is free and one in another of its functions red, and a labCall elsewhere is red; one inside a string, and a fetch of a node's root, are free; the three stream reads are free in their own scripts and red elsewhere, as is any other post in those scripts. Then checks, over a tree planted in a temp folder, finds the planted post red, its neighbour green, and leaves the suite out.
