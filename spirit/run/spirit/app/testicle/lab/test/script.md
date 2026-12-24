# spirit/app/testicle/lab/script.js — its own test

The lab module (goal/G49.60, issue 13): the slots of the lab, `hand`, `give`, `reap`, `slots`. Its `restart` is gone (Andy, 2026-12-24, goal/G49.75, Q62: *"yes"*: no restart interface for lab nodes). The lab verbs are its door; their declarations are tested in `spirit/app/testicle/test`.

- `slots()` is a lab: `MAX_LAB_NODES` slots, free, the lab type accepting them.
- `hand({files}, caller)` answers a held slot: the caller's pid as holder, a time, the files planted in its folder. Each hand its own slot; a hand with every slot held waits and is answered the slot a give frees. A file path leaving the slot folder is refused `bad-request` and nothing stays held.
- `give({id})` frees the slot and empties its folder; `give` of a slot not in the lab is refused `no-such-slot`.
- The lease: `reap()` takes back the slot of a holder whose process has ended, ends its node and empties its folder, and leaves a living holder its slot. `reap` is a function of the module, no verb.
- The node: a held slot has a node up on its port; `give` and `reap` end the node. Nodes are started by `spirit.job.run`. What the node is (the lab's snapshot of the tree) is the lab module's to decide; the tests ask only that a port answers.

## The real node (Andy, goal/G49.60: "yes")

- A held slot runs a real spirit node, `node spirit/server/script.js --port <port>` in the slot's `spirit/run`; the port answers `spirit.branch` over POST /spirit.
- The planted files are put on a snapshot of the checkout's tree, so the slot folder holds `spirit/run/spirit/server/script.js` and the planted files; the checkout is not touched.
- `give` ends the node.
- The small stand-in server may stay only where a test uses it.

- The node of a slot runs without debug mode (asked for it, it does not answer debug true) and is closed to every origin (a call with an Origin header gets no allow-origin header): testicle's pages module reaches it by forwarding, from this machine, not from the page's own origin.

The slots are named laba to labh, as a slot's id is a word and a word holds no digit (goal/G49.70, 2026-12-17): named lab1 to lab8, every real slot was refused by lab.give. Hands run at once and start their nodes side by side; the git checkouts of their folders are made one after the other, as git refuses two worktree adds in one repository at the same moment. Every add, move, removal and prune the lab makes in the lab repository runs under labNodes' lab lock (withLabLock), as labNodes' own hand-outs do: without it the lab's prune dropped a node's registration while a hand-out made it, and hand-outs failed (wsl, goal/G49.75). A slot keeps its checkout: give moves it out of the slot folder to a kept folder of its own (the slot folder is empty), in the temp folder of the checkout the lab belongs to, so every suite tree of that checkout finds it again on its next run, on the same drive as the slot folder, as git moves a worktree on one drive only, and the next hand moves it back and resets it to the snapshot, cleaning every file the last holder made; a slot folder a run left behind (a run that hung ends with its slots held) is a checkout too, reset and cleaned the same way, never deleted and checked out again; while the lab is idle, it checks out a kept folder for a free slot that has none, one at a time, so a hand waits behind one checkout at most (cw, goal/G49.75: a hand took 8 s, and holding every slot ran past its limit).

## One start of the lab (goal/G49.75)

Andy, 2026-12-24, Q63: *"yes"* to *"May testicle's lab suite join the lab tool's suites allowed to start nodes, and start its slots' nodes once at its start, every check reusing them?"*. The first check loads the module, notes the lab as it stands, every slot free, and hands every slot at once, one of them held by a process of the suite's own that it ends before reap is judged; every later check reuses those slots, so none waits on a node start but the one a give frees for the waiting hand. The check of a path leaving the slot folder now asks that it leaves the number of held slots as it was.
