# spirit/testicle/restart/script.js

The one place a node handed to a suite is stopped, started or restarted.

- `restarter(node)`: handed a node providedNode gave, answers `stop()`, `start()` and `restart()` for it. Stop leaves its address answering nothing; start brings it back on the same run and the same address, its process noted as the lab node's pid, so the world's release still stops it, and switches DEBUG on again; restart is the two.
- Its own suite, `spirit/testicle/restart/test/script.js`, is the only suite whose checks stop, start or restart a node, and the only one testicle does not judge on the three survival rows (the run node, browser and app servers survive it). Every other suite keeps them.
- After its checks the suite waits for any stop, start or restart still in flight and starts the node again if it does not answer, so the world is never left with its node stopped.
- Each block is a `test.forScript` and judges the script it names; that script's spec stays in its own test folder.

## Its blocks

- spirit/testicle/headLessChrome, first in the suite, before any block holds a lab node: scratchTree's lab trees, freeTree, a lab reset before each hand-out, and git locks left in lab's repo.
- spirit/app/testicle/job/headlessbrowser: the job loads and hands out ensure, newPage, isUp and stop, and with a Chrome handed in SPIRIT_CHROME_PORT, ensure answers that port and starts none.
- spirit/element/search: a search on the provided node's page, the node restarted, asks again with nothing typed, and its new row is drawn beside the one it held.
- spirit/app/agent/server: a restarted node starts the agent's server while it is active. A persona row is made through its verbs before the restart (setup), and after it the agent answers persona.search and still lists that row, asked through its verbs, not its page.
- spirit/element/search/app/serverDEBUG: a server switched to DEBUG starts with DEBUG on after the node restarts too, checked on the agent app, and DEBUG is switched off again after.
- spirit/element/search/icon/list: the whole page scenario, from the provided node, the provided relay and Chrome coming up to the faces on a faceable relay reading the set once. Its set of glyphs is read in its setup, marked setup.

## The relay server's scratch-node checks

Checks of a scratch node seated on a scratch relay, judging spirit/relay/server/script.js. Only the owner's next connect restarts a node; a node reaches a relay added to its list while it runs.

- The owner node and its relay boot side by side: the owner's key is written into its tree before it starts, as the node would write it, so the relay can be told its owner first.
- The world keeps both lab relays up for every suite. This suite alone takes them down: it asks the world to lend them before the check of two relays asked at once, and again before the relay server's checks, and gives them back after that check, and at its end, the world bringing them up again. The face list check above uses the world's face relay while it is up. The one-seat relay is one of the lent lab relays; it stops the first one before it starts, gives that tree a new key, and hands itself over to the peer checks below when they start.
- A relay's key is read from its tree's identity file once it is up: the lab resets a tree before its next use, so a key read earlier for the same folder may be one that tree no longer has.

## The peer server's scratch-node checks

Two scratch nodes seated on a scratch relay, judging spirit/peer/server/script.js: B stopped for an expiring post. A, B and the relay boot side by side, A's and B's keys written into their trees first, after the one-seat relay of the relay checks is handed back to the lab.

## The node server's launcher checks

The eight checks that start spirit/server/script.js as a node or relay, judging it: a node asserts its identity (key) at boot-time and no node listens without a public key (its tree's identity file set aside before the start, the key read at the first connection the node accepts, the file put back after), with no mode and --port, with --node and --port, with --no-debug, --help, --port before --run, a mode it does not know, and --relay on a store that cannot open. They share one stop and one start of the provided node: the first of them stops it, each launches the server in its tree and ends that launch, and the relay check, the last, starts the node again; if a check fails on the way, the suite's after-step starts it.

The node server's garbage restart check: the node, restarted, comes up with every app server it turned on named in its api. It takes the provided node with those servers on itself.

## The testicle mount page's lab-node checks

- Each uses the provided node, its files planted in its tree and removed when the suite ends, and most open a Chrome page on it: the mount page served as 200 text/html, a page mounting its module, a missing or climbing module failing, and the three report checks.

## The test helpers' node checks

- `startNodeOn` on a lab tree, a node asked from inside a lab node's tree, two relays asked at once, `standIn` on a scratch node with the publisher and the node reader on it, the world's reset, the world's hand-outs on asking and its line for a node that does not answer, `standInOn` switching desk off and on, and the node and Chrome handed on to a child, which starts neither.
- This block comes first in the suite. Every block's body runs in one run, and the blocks after it hold four personal nodes until the suite ends. The check that asks for a node from inside a lab node's tree asks for its host as a lab tree, not a started node, and ends the children that asked as soon as their answers are in.
- `standInOn` stands alone in a last block at the end of the file: a check cut as hung ends the suite's run, so a cut there stops nothing after it.
- The icon list block leaves, on the provided node, every 127.0.0.1 relay seat but its own, by the row's key, before it claims its face: the node keeps the face on the last run's scratch relay, gone by then, and refuses the same name on another relay. noderoutes.net is never left.
