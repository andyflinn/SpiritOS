# spirit/app/agent/server/script.js

The Agent in `spirit/app/agent/`, as Andy sees it (goal/G43.13). Its test is `./agent.js`: the node its runner provides (goal/G49.70), the agent switched off on it first, its node.json kept by the planter and put back at the end, the node restarted then, and the rows it added deleted; and real clicks in a real Chrome on the appSelector, made as the shell app (`spirit/element/script.js`) makes it.

`agent.js` is a few lines: on a page it loads `browserAgent.js`, in a node `agent/server/server.js`. Their own suites are `./browserAgent.md` and `./server/server.md`.

## Requirements

### Its one switch

- `active` in `spirit/state/app/agent/node.json` is its one switch. Before Activate no server job runs, its verbs are not answered, its row is in the pane and it has no tile.
- Activate on its row starts the server, under the job id `spirit.app.agent`, with its rows in `spirit/state/app/agent/data/`.
- Deactivate stops the server. Its row stays in the pane and its tile goes.
- A restarted node starts it while it is active, and the rows made before are there.

### What Andy sees

- Its tile opens the app; its ✕ puts it out of view (the panel hides, never destroys: what it drew stays, none of it shown), and it opens again.
- The model, persona and job tables each show their row.
- A row the server adds reaches the page's `spirit.required.spirit.data.agent` with no reload: `data.js` takes the id `spirit.app.agent`.
- The server's tool on the right strip shows ⚙, and its panel shows the agent's icon, then its label, then serverDEBUG (goal/G43.15). Pressed, `agent.DEBUG {}` says true, the node keeps `debug` true in `spirit/state/app/agent/node.json`, no `config.json` of the agent's own is written, and the panel says turn off DEBUG.
- Nothing throws on the page.

### What goes

- The tick box `showDebug` is off the page.
- No sidecar of the agent stands anywhere, and no code or test of the agent names one.
- No code of the agent names `process/js/agent` or `shell/agent`.

## Not judged here

- What the box puts out of this item: bundles, faces and puppets, and a tag.

## Moved

The centreTabs and listBoxes parts judge what `spirit/app/agent/element/script.js` draws: they are `./element.md`'s and `./element.js`'s (goal/G47.1).
