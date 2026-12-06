# spirit/app/agent/element/table/model/row/script.js — its own test

One model row in the page (goal/G41.4): its fields, handed to the tables' row element (`../row.js`, tested in its
own folder), which edits them, saves each as it changes and deletes the row. Owed since the rule *"every production script has its own test"* (goal/G47.1, box v72). It runs in node on a window of its
own; the row element is a stand-in handed as `spirit.requireScript`'s answer, keeping what it
was handed. The same world as the other tables' `row` tests.

- Before it runs there is no `spirit.required.spirit.app.agent.element.table.model.row`; once it has, it stands
  there with `create`.
- As it loads it requires the agent branch's interface, `spirit.requireScript('spirit/app/agent/script.js')`, which brings
  the branch's data.js with it (goal/G41.28: its table's rows are the agent branch's cache); it requires no data.js
  itself, since only an api.js requires its data.js (goal/G47.1).
- `create(container, id, added, detail)` loads `../row.js` itself (rule/26) and makes the row element in that
  container, told its table, `model`, the id, `added` true only when it is `true`, and the title row's look,
  `detail.look('model')` (null with no detail pane).
- Its fields are `label`, `offer`, `capabilities` (goal/G49.48, box v7) and `useProbability` (goal/G49.51, box v15, points 1 and 9).
- Every field but `useProbability` is output only (goal/G41.21: *"model details, capabilites, is output only"*); `useProbability` is the one to edit, and it gives the slider "never" for 0 and "always" for 1.
- Its label is the model's name as the provider gives it, shown as Model (Andy: *"the label hold the model name as provided by the provider, and is output only in the models UI"*).
- Its `offer`, the pairing it came from, is shown as that pairing's icon and label, asked of `spirit/provider/offer`; a
  pairing no longer there is said to be gone.
- Its `destroy` destroys the row element it made; destroyed before the row element has loaded, it makes none.

## What its test must try to break

A field dropped, renamed or of another kind; a mandatory field the server names left out; the row element made in
another container or for another table; a row element made after its destroy.

Asked of a real browser (goal/G49.51, test 9): on a node whose Fill added a model, the row's slider (a range input) stands
at 0 and says never; moved and left at 0.5 it saves 0.5; at the right end it saves exactly 1 and says always; at the left end
it saves exactly 0 and says never; after a reload the slider shows what was saved. Not judged here: how a slider is dragged
by a hand (the slider's own test, `spirit/app/agent/element/probabilitySlider/script.js`, drives its range input).
