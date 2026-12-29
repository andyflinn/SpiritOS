# spirit/app/desk/element/desk/script.js

The Desk app's page: the List of goals and items, and the Rules. This test covers what
goal/G41.1, goal/G41.9, goal/G41.11, goal/G43.22, goal/G43.3 and the verifier's removal require of it.

## Requirements (goal/G41.1)

- **Icons are glyphs**: every icon desk.js draws is written as the glyph itself: a goal's 📁, an item's ❌ while it asks Andy and
  💻 otherwise, and the battle mark ⚔️.
- It reads no icon table (`iconIndex`, `ICON`) and has no lookup of a name into one (`deskIcon`).

## What its test must try to break

- An icon looked up by key, drawn as nothing once the table is gone.

## Requirements (goal/G41.9)

Every are-you-sure on the page is an armingButton, in place of
the arming desk.js hand-rolled.

- **It loads armingButton itself**, through `spirit.requireScript('spirit/element/armingButton/script.js')`.
- **Nothing hand-rolled is left**: no `data-armed`, no `armUntilElsewhere`, no armed flag of its own (`deskArmed`,
  `deskArmOrFire`, `deskDisarm`); armingButton arms, says so, and hands the shell its disarm.
- **Each two-press button is an armingButton handed the app's api**, saying today's armed wording; its first press
  asks nothing, its second presses as before:
  - End design mode → `End design mode: sure?`, then `press.end.design` on the goal;
  - Start design mode → `Start design mode: sure?`, then `press.start.design`;
  - Go all → `Go all: sure?`, then `press.go.all` on the goal. Since goal/G49.50 each press is its own verb, asked with the row's id alone.
- A goal's Close in the List pressing at once (goal/G41.9) is ended by goal/G43.30, below.

## What its test must try to break (goal/G41.9)

- A button armed by the page itself rather than by armingButton; a first press that already presses; an armed
  wording lost.

## Requirements (no verifier in desk)

Desk's face has no Verifier tab, no run status (neither its element nor the List column it filled), and deskDetails no
verifier parts. Agents still claim done; only the user presses done. No verifier is involved with desk anywhere.

- **Done in a row is a plain press**: no warning mark, no arming; one press sends `press.done` on that row.
- **No Verifier tab**: the page draws no Verifier tab or pane, and loads nothing of a verifier (no data.js of
  one, no run status).

## What its test must try to break (no verifier in desk)

- A Done that arms or carries a mark; a Verifier tab drawn; a verifier's part still loaded at mount.

## Requirements (goal/G41.11)

- **Armed is red, also on the design buttons.** Start design mode and End design mode carry no inline background: an
  inline colour beats the shell's armed red (`#app-content button[data-armed]`, shell.css). Their colour comes from a
  class of each that shell.css paints only while the button is not armed (`.<class>:not([data-armed])`).

## Requirements (goal/G43.22)

- **No Team and no Apps**: the page draws no Team chat,
  no Team tab and no Apps tab.

## What its test must try to break (goal/G41.11, goal/G43.22)

- An inline `style` background left on either design button; a class whose colour shell.css paints armed or not.
- A Team chat, a Team tab or an Apps tab drawn after all.

## goal/G41.11: every list in a box of a stated size (rule/16)

Every probabilitySearch list of the Desk page, the List (items.search) and the Rules list (rules.search), is mounted in a
box of class fill, and every box between it and the app's own box is fill too: no stat-tile, no box only as tall as its
content. A dropdown stands inline, as every dropdown in the tree does, and is not asked.

## Requirements (goal/G43.3)

On the List's search, item.search, the filters [Current Goal Only] and [Goals Only] are mutually exclusive: both may be off, but only one is on at a time. [Current Goal Only] is the only filter on by default, and it shows the current goal when the page opens.

`./desk-opened.html` opens the real page in a real browser, on a stand-in desk, with nothing on the stream:

- At open, [Current Goal Only] alone is on, the first search asks for the current goal, and the current goal and its item show. No push from the stream is needed for that: a search answer asked with `currentGoalOnly` holds the current goal.
- [Goals Only] pressed turns [Current Goal Only] off, and the other way round. The search and the rows follow.
- Pressed again, both are off, and every goal's items show.

## Requirements (goal/G43.30)

Every Delete and every Close press in Desk (its rows, the item detail, the rule dialog) is an armingButton, and a test presses each one once on the real page and finds that nothing happened.

- **Every Close in the List is an armingButton**: a goal's with nothing under it open, and a done item's in its row. The first press arms it and presses nothing, the second presses `close`.
- **On the real page**: a scratch node with desk on, a goal and its item pressed done; the Desk element on the face page; each Close the List draws pressed once leaves the item done, and each stands armed.

## What its test must try to break (goal/G43.30)

- A Close that closes on its first press, in the stand-in or on the real page; a check of armed buttons that passes on none drawn.

## Requirements: an item's details open every time

After one item's details are closed, every other item still opens with its whole details, not its title bar alone.

1. Every item opens in the one details layer, every rule in the one rule layer. A closed layer is hidden, not destroyed
   (spirit/element/panel/script.js), and the details find their parts by id. So a second layer of the same kind drew into the
   first one's hidden parts and showed its title bar alone.
2. Opening another row fills that layer again with that row, under its title.

## What its test must try to break

- In a real browser on a scratch node, with desk switched on, a goal and two items: the first item opened, closed with its
  ✕, then the second opened. The second must draw its own details, and there must be one layer, not two.

## The noPlugins part: spirit/app/desk/element/desk/script.js

goal/G43.22. Its test is the noPlugins part of `./desk.js`: the tree read as it is, comments left out.

The apps and plugin system is gone: only goals, items and rules are left, and the verifier parts stay for now.

### Requirements

- G0 is gone from the UI and the server, and kept in the database: the desk page names no `goal/G0` and no plugin, and draws no Apps tab and no plugin tab.

## Rules go out of Desk (goal/G47.4)

Rules are gone from Desk.

- The rule panel element (ruleDetails) is gone.
- Desk draws no Rules tab and mounts no rules list (the Rules fill-box check goes).
