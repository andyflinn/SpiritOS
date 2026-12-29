# spirit/app/agent/element/script.js

The agent face app (goal/G41.1): the face of the agent server, built on the `workBench` element. It runs on the face
on loopback and through a relay alike.

No agents talk to each other through it: each agent sees itself as the only agent and user of the node (goal/G3.1
and G41.1's Q1).

## Its files

- `spirit/app/agent/element/script.js`, the app on a page, loaded by `agent.js` (`./agent.md`).
- `spirit/app/agent/manifest.json`, its manifest, in the new shape.

## Requirements

- It is an element (goal/G43.13): `spirit.required.spirit.app.agent.element.create(container)` answers `{ destroy() }`. It names no `activateApp`.
- It reads only its container (the `{ title, open }` the appSelector's launch hands it go unread), and hands its tables no api: each table is made with its box and the detail pane, `create(box, detail)`, and its list asks `agent.<table>` through the spirit object itself. No new verb; its code makes no api.
- It keeps no state of its own: no `showDebug`, no `relay-state`, no title of the old shell, and opening it saves no file.
- Its whole app area is one workBench: it hands `workBench.create` a box that takes the shell's `fill` class (rule/16).
- It bootstraps its own components: with no workBench on the page, it loads `spirit/element/workBench/script.js` through `spirit.requireScript`, then builds.
- The workBench has two tools on its right strip (the server's and the bundle editor, below), and on its left one per table of `agent.db`,
  in the order model, persona, job (goal/G49.48 took the provider one), each with an icon of its own.
- A table's tool mounts that table's own element: it requires `spirit/app/agent/table/<name>/list.js` into a
  box of the shell's `fill` class.
- The server's tool on the right strip takes ⚙, not 🐞, and its panel shows serverDEBUG for the agent: its mount loads
  `spirit/element/search/app/serverDEBUG/script.js` and makes it in its box. It draws no checkbox and calls no debug verb of the agent's.
  Above serverDEBUG it shows the agent's icon and label, through changeAppIcon and changeAppLabel (goal/G43.15).

## Requirements (goal/G41.21)

- **The right strip gets its first real tool: the bundle editor.** Two right tools: the agent server's DEBUG box
  (`server`) and the bundle editor, whose mount requires `spirit/element/bundleEditor/script.js` and makes it in the box it is
  handed.
- **The Grants tool goes**: the left strip holds one tool per table, model, persona and job; the
  app names no grants panel and no grant table.

### 💬 Select Persona, and the chat it opens (goal/G41.26)

- The left strip holds one more tool beside the tables': icon 💬, title `Select Persona`.
- Mounted, it loads the agent tables' element itself and draws its title row, 💬 Select Persona, then, in a box of its
  own, only a personaSelector:pane: the persona table's search in pane mode (`agentDetail.search`, rule/29), handed
  no api, and no Add.
- A persona picked there loads `spirit/element/chatPane/script.js` and opens the chat pane (`./chatPane.md`) in a closable tab of the
  workBench's centre, for that persona; another persona picked opens its own tab beside it (goal/G41.31:
  `spirit/app/agent/server/test/script.md`, its centreTabs part).

## What its test must try to break

- A DEBUG switch that does not follow the server's job in spirit.required.spirit.data.job.data, or follows the click instead.
- A state kept in the cache before the app opened, not shown at once.
- A table handed an api, or an api made in its code.
- A file saved at all.
- A Grants tool left, or a right strip without the bundle editor.

## The centreTabs part (once in ./agent.js)

goal/G41.31. The agent app's centre is a tabContainer, judged by real clicks in the Chrome and on the node its run provides (goal/G49.70), its zz rows swept before and after, at `/face.html`.

### Requirements

- **A tabContainer stands in the centre**, from the start, with no tabs.
- **Each panel is a closable tab, activated if it exists, created if not.** Headers: model, persona and job `<icon> <label>`; chat `<chat-icon> <persona-label>`, a tab of its own beside its persona's; a node's bundle `<bundle-name>`; a bundle not node-owned `(<bundle-name>)` in italic print.
- **The tabs stay when the left tool changes** (Q1).
- **A label changed anywhere: its header follows.** A tab closes when it hears its row deleted. Its close button takes it away, and the row stays.
- **A tab has one listener on its row**: a press on a row that has its tab adds none, and closing the tab lets go of it.
- **An unsaved add-tab says `new <row-type>*`.** Saved, it reads as its row, and pressing that row in the list activates it: no second tab.
- Grants keeps `<owner>-<bundle>`: `spirit/app/grants/element/test/script.js`.

### What its test must try to break

- A second tab for a row, or for a saved Add. A persona's tab and its chat's taken for one. A header that keeps an old label.

## The listBoxes part (once in ./agent.js): the app as one: every list in a box of a stated size

The agent app's lists, walked from each list to the app (goal/G41.18; rule/16). Its test is the listBoxes part of `./agent.js`. The app
runs on a small page (the one Desk's suite drives, copied) with the real workBench and table elements. The
search element is a recorder that keeps the box each list was made in. The selectors and the agent server are
stand-ins, the selectors in the shell's element shape, `<name>.create(container, options)` (goal/G41.19), the server tool's app icon, label and DEBUG switch among them.

Every list of the agent app, as in files and contacts, gets a box of a stated size, so the tool bars at the top of a
container do not scroll away. A probabilitySearch in pane mode shows its filters, then its search row, then a pane that
uses the rest of the height, and every box above it follows that rule.

rule/16: every probabilitySearch is mounted in a box of class `fill`, inside a pane that fills its app. The search
element's own pane already holds the filters and the search row at their height and gives the list the rest
(`spirit/element/search/script.js`). What it needs is that its box, and every box above it, states its size. This suite
asks that of the app as a whole, the way Desk's does (`spirit/app/desk/element/desk/test/script.md`, goal/G41.11).

### Requirements

- The app mounts into a `fill` box of the whole app area.
- Shown by its strip button, the list pane of each tool stands in a `fill` box, and so does every box from it up to the
  app:
  - model, persona and job: the table's list (`spirit/element/table/list/script.js`).
- Every list pane the app drew, three at least, meets the same rule. A list drawn as a dropdown stands inline, as every
  picker in the tree does, and is not asked.

### Requirements (goal/G41.21)

- The grant tool went with agent.grant: the list panes judged are the tables', now model, persona and job (goal/G49.48).

### Requirements (goal/G41.26)

- The 🧠 Models pane draws one title row saying Models, then the row `? [provider dropdown] [Ask]` (goal/G49.48), then
  the model list.

### Requirements (goal/G41.28)

Everything uses `spiritData.js` and its companions such as `clientCacheManager.js`, without exception.

- Every list pane the app drew is a view of its table in the agent branch's cache: it is handed that table's branch,
  `spirit.required.spirit.data.agent.data.branch(table)`. The page runs the real data set, its node known, and each branch's data.js,
  which only its api.js requires (`spirit.requireScript('spirit/app/agent/script.js')`, goal/G47.1).

### What its test must try to break

- Any box between a list and the app that is only as tall as its content. Mutated:
  - the workBench's side pane without `fill`;
  - the table list's own box without `fill`.
- A Models pane whose button stands above its title row, or that draws its title twice.
- A list pane handed no branch, or another table's.
