# spirit/testicle/restart/script.js

The one place a node handed to a suite is stopped, started or restarted (Andy, 2026-12-24, goal/G49.75: *"why are not all tests that START/STOP A NODE IN ONE SUITE YET?????"*; earlier: *"can all restart-node-tests be a general suite with node-(re)start rule exemption?"*, *"consider the elimination of a restart-interface for lab nodes a target-achievement of this item"*).

- `restarter(node)`: handed a node providedNode gave, answers `stop()`, `start()` and `restart()` for it. Stop leaves its address answering nothing; start brings it back on the same run and the same address, its process noted as the lab node's pid, so the world's release still stops it, and switches DEBUG on again; restart is the two.
- Its own suite, `spirit/testicle/restart/test/script.js`, is the only suite whose checks stop, start or restart a node, and the only one testicle does not judge on the three survival rows (the run node, browser and app servers survive it). Every other suite keeps them.
- After its checks the suite waits for any stop, start or restart still in flight and starts the node again if it does not answer, so the world is never left with its node stopped.
- The checks moved here keep their titles and asserts as they were in the suites they came from.

- Moved from spirit/element/search: On a reconnect a search runs once more by itself (box v148): a search on the provided node's page, the node restarted, asks again with nothing typed, and its new row is drawn beside the one it held.
- Moved from spirit/app/agent/server: a restarted node starts the agent's server while it is active. A persona row is made through its verbs before the restart (setup), and after it the agent answers persona.search and still lists that row; asked through its verbs, not its page (Andy, 2026-12-24, Q89: *"yes to those minor changes in suites"*).
- Moved from spirit/element/search/app/serverDEBUG: a server switched to DEBUG starts with DEBUG on after the node restarts too; checked on the agent app, not a planted one (Andy, 2026-12-24, Q89), and DEBUG switched off again after.
- Moved from spirit/element/search/icon/list: its whole page scenario, from the provided node, a scratch relay and Chrome coming up to the faces on a faceable relay reading the set once, word for word, its rows still on the icon list's script; its set of glyphs is now read in its setup, which is marked setup (Andy, Q87, Q89).

## The relay server's scratch-node checks (moved from spirit/relay/server/test, goal/G49.75, Q88, Andy 2026-12-24: yes)

The relay server suite's checks of a scratch node seated on a scratch relay restarted those scratch nodes: the owner node at its seat, at its next connect and for the one-seat relay, and zzbee at its first connect. They moved here word for word, every check after them that runs on what they set up with them, and still judge spirit/relay/server/script.js. Their spec stays in spirit/relay/server/test/script.md.

Only the restart that is the subject of a check stays: the owner's next connect (Andy, 2026-12-25, Q131: "unnecessary restart are stupid, especially if there not the subject matter of a check, you may drop the node restart"). A node reaches a relay added to its list while it runs, so the owner at its seat, the owner for the one-seat relay and zzbee at its first connect are no longer restarted.

- The owner node and its relay boot side by side: the owner's key is written into its tree before it starts, as the node would write it, so the relay can be told its owner first.
- The one-seat relay is the second lab relay this suite holds while the face list check above keeps the other; it stops the first one before it starts, gives that tree a new key, and hands itself over to the peer checks below when they start.
- A relay's key is read from its tree's identity file once it is up: the lab cleans a tree before it hands it out again, so a key read earlier for the same folder may be one that tree no longer has.

## The peer server's scratch-node checks (moved from spirit/peer/server/test, goal/G49.75, Q88)

Two scratch nodes seated on a scratch relay, A restarted after B's seat and B stopped for an expiring post, with every check that runs on them, moved here word for word. They still judge spirit/peer/server/script.js; their spec stays in spirit/peer/server/test/script.md.

A is no longer restarted after its relay is added (Q131, as above); A, B and the relay boot side by side, A's and B's keys written into their trees first, after the one-seat relay of the relay checks is handed back to the lab.

## The node server's launcher checks (moved from spirit/server/test, goal/G49.75, Andy 2026-12-25: "IT IS START/STOP TESTS (NOT SUITES) THAT SHOULD BE MOVED THERE")

The seven checks of the node server suite that start spirit/server/script.js as a node or relay: with no mode and --port, with --node and --port, with --no-debug, --help, --port before --run, a mode it does not know, and --relay on a store that cannot open. They share one stop and one start of the provided node (Andy, 2026-12-25: "the start-stop suite, once it's inhabitant tests are moved, then can be optimized to attacch multiple/all tests to a single start/stop/start/stop sequence"): the first of them stops it, each launches the server in its tree and ends that launch, and the relay check, the last, starts the node again; if a check fails on the way, the suite's after-step starts it. They moved here with the helpers they use, their bodies and titles as they were, and still judge spirit/server/script.js. Their spec stays in spirit/server/test/script.md; the node server suite keeps every other check.

The node server's garbage restart check moved here too (Andy, 2026-12-25, Q124: "why not? every suite is supposed to cleanup up the provided-node state enough to make the assertions it needs"): the node, restarted, comes up with every app server it turned on named in its api. Its title and asserts are as they were; it takes the provided node with those servers on itself, as the garbage set-up gave it before. In the node server suite the acting-verbs garbage check now takes the node as the reading garbage left it, its servers on, with no restart before it.

## The testicle mount page's lab-node checks (moved from spirit/app/testicle/pages/test, goal/G49.75, Andy 2026-12-25: "IT IS START/STOP TESTS (NOT SUITES) THAT SHOULD BE MOVED THERE")

- Each borrows a lab node from testicle's lab, and most open a Chrome page on it: the mount page served as 200 text/html, a page mounting its module, a missing or climbing module failing, and the three report checks. Titles and asserts as they were.

## The test helpers' node checks (moved from spirit/testicle/headLessChrome/test, goal/G49.75, Andy 2026-12-27: "no motherfucking start/stop nodes outslide of the start/stop siote")

- `startNodeOn` on a lab tree, a node asked from inside a lab node's tree, two relays asked at once, `standIn` on a scratch node with the publisher and the node reader on it, the world's reset, the world's hand-outs on asking and its line for a node that does not answer, `standInOn` switching desk off and on, and the node and Chrome handed on to a child, which starts neither. Titles and asserts as they were.
- This block comes first in the suite. Every block's body runs in one run, and the blocks after it hold four personal nodes until the suite ends, so the check that asks for a node from inside a lab node's tree found none free and was cut. It asks for its host as a lab tree, not a started node, and ends the children that asked as soon as their answers are in.
- `standInOn` stands alone in a last block at the end of the file: a check cut as hung ends the suite's run, so a cut there stops nothing after it.
- The icon list block leaves, on the provided node, every 127.0.0.1 relay seat but its own, by the row's key, before it claims its face: the node keeps the face on the last run's scratch relay, gone by then, and refuses the same name on another relay. noderoutes.net is never left.
