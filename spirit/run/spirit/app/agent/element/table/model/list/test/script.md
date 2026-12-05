# spirit/app/agent/element/table/model/list/script.js — its own test

The model table in the page (goal/G41.4): its rows in the tables' shared element (`../list/script.js`, tested in its own
folder), a row picked opening in its editor (`../row/script.js`), and one button that fills it from the providers
(goal/G49.48, box v7). It runs in node on a window of its own; the shared element and the row editor are stand-ins that
keep what they were handed.

- Before it runs the page has no model table element; once it has, it stands there with `create`.
- `create(container, detail)` loads what it uses itself (rule/26) and makes the shared element in its container, told its
  table, `model`, and the detail pane.
- No Add (Andy, on G41.18: *"get RID of [Add a Model] button"*).
- It names no columns of its own: the shared table's columns for `model` stand (tested there).
- A row picked opens in the model row editor.
- One button, `Fill from Providers`, calls the model verb's `fill`. Pressed again while it waits, it asks nothing more.
  It says it is asking, then how many were added and removed, or why it was refused. Making the list asks nothing.
- `refresh` refreshes the shared table; `destroy` destroys it and empties the container, and a fill answered late says
  nothing. Before its parts have loaded, refresh throws nothing, and destroyed then it makes no table.

## What its test must try to break

An Add button back; a fill asked on opening; two fills from two presses; a refusal not said; words said after destroy.
