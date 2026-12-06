# spirit/app/agent/element/table/job/row/script.js — its own test

One job row in the page (goal/G41.4): its fields, handed to the tables' row element (`../row.js`, tested in its
own folder), which edits them, saves each as it changes and deletes the row. Owed since the rule *"every production script has its own test"* (goal/G47.1, box v72). It runs in node on a window of its
own; the row element is a stand-in handed as `spirit.requireScript`'s answer, keeping what it
was handed. The same world as the other tables' `row` tests.

- Before it runs there is no `spirit.required.spirit.app.agent.element.table.job.row`; once it has, it stands
  there with `create`.
- As it loads it requires the agent branch's interface, `spirit.requireScript('spirit/app/agent/script.js')`, which brings its
  data.js (goal/G41.28: its table's rows are the agent branch's cache); it requires no data.js itself.
- `create(container, id, added, detail)` loads `../row.js` itself (rule/26) and makes the row element in that
  container, told its table, `job`, the id, `added` true only when it is `true`, and the title row's look,
  `detail.look('job')` (null with no detail pane).
- Its fields are `label` (name) and `job` (code), then `maxTokens`: no model, no loop and no persona (goal/G49.51, box v15, point 2: *"A cognitive job loses its model field."*).
- It has a field `maxTokens`, labelled "Max tokens" (goal/G49.49, point 11).
- It has no model field, and no persona or provider (goal/G49.51, test 5).
- Its mandatory fields are `icon`, `label`, as its server names them (goal/G41.21: *"# mandatory fields (server AND ui)"*).
- Its `destroy` destroys the row element it made; destroyed before the row element has loaded, it makes none.

## What its test must try to break

A field dropped, renamed or of another kind; a mandatory field the server names left out; the row element made in
another container or for another table; a row element made after its destroy.

Asked of a real browser (goal/G49.51): the row draws no model dropdown and no Model label, once it is drawn with Max tokens in it.

Asked of a real browser too (goal/G49.49, point 11): the field "Max tokens" stands empty for a job with none, a number
typed there is saved, and emptied again the job has no limit.


Temperature (goal/G49.51, box v18, points 11 and 12, test 12): the row has a field Temperature, and, asked of a real browser, the editor
shows it on one slider from 0 to 2 with a blue to red track, saying "model default" while unset (a new job holds -1); moved to 1.2 and
left, it shows 1.2 and the job holds 1.2; drawn again it stands on 1.2; reset makes it unset again, "model default" and -1. The box
names no control for the reset: assumed to be a button of the row whose text, title or aria-label says "reset" (one place in the test).
