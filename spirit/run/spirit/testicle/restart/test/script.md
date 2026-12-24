# spirit/testicle/restart/script.js

The one place a node handed to a suite is stopped, started or restarted (Andy, 2026-12-24, goal/G49.75: *"why are not all tests that START/STOP A NODE IN ONE SUITE YET?????"*; earlier: *"can all restart-node-tests be a general suite with node-(re)start rule exemption?"*, *"consider the elimination of a restart-interface for lab nodes a target-achievement of this item"*).

- `restarter(node)`: handed a node providedNode gave, answers `stop()`, `start()` and `restart()` for it. Stop leaves its address answering nothing; start brings it back on the same run and the same address, its process noted as the lab node's pid, so the world's release still stops it, and switches DEBUG on again; restart is the two.
- Its own suite, `spirit/testicle/restart/test/script.js`, is the only suite whose checks stop, start or restart a node, and the only one testicle does not judge on the three survival rows (the run node, browser and app servers survive it). Every other suite keeps them.
- After its checks the suite waits for any stop, start or restart still in flight and starts the node again if it does not answer, so the world is never left with its node stopped.
- The checks moved here keep their titles and asserts as they were in the suites they came from.

- Moved from spirit/element/search: On a reconnect a search runs once more by itself (box v148): a search on the provided node's page, the node restarted, asks again with nothing typed, and its new row is drawn beside the one it held.
- Moved from spirit/app/agent/server: a restarted node starts the agent's server while it is active. A persona row is made through its verbs before the restart (setup), and after it the agent answers persona.search and still lists that row; asked through its verbs, not its page (Andy, 2026-12-24, Q89: *"yes to those minor changes in suites"*).
- Moved from spirit/element/search/app/serverDEBUG: a server switched to DEBUG starts with DEBUG on after the node restarts too; checked on the agent app, not a planted one (Andy, 2026-12-24, Q89), and DEBUG switched off again after.
- Moved from spirit/element/search/icon/list: its whole page scenario, from the provided node, a scratch relay and Chrome coming up to the starred faces reading the set once, word for word, its rows still on the icon list's script; its set of glyphs is now read in its setup, which is marked setup (Andy, Q87, Q89).

## The relay server's scratch-node checks (moved from spirit/relay/server/test, goal/G49.75, Q88, Andy 2026-12-24: yes)

The relay server suite's checks of a scratch node seated on a scratch relay restart those scratch nodes: the owner node at its seat, at its next connect and for the one-seat relay, and zzbee at its first connect. They moved here word for word, every check after them that runs on what they set up with them, and still judge spirit/relay/server/script.js. Their spec stays in spirit/relay/server/test/script.md.

## The peer server's scratch-node checks (moved from spirit/peer/server/test, goal/G49.75, Q88)

Two scratch nodes seated on a scratch relay, A restarted after B's seat and B stopped for an expiring post, with every check that runs on them, moved here word for word. They still judge spirit/peer/server/script.js; their spec stays in spirit/peer/server/test/script.md.
