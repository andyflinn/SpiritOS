# spirit/element/monitor/task/script.js

goal/G47.1. Andy: *"new element spirit/element/monitor/task/script.js (to replace the run-job rowForm in app:detail) rowForm: <app-icon> "<app-name> + <status-message-while-running>" [run|cancel|delete]"*; *"yes make it an improvement on the current run-rowForm in app and isolate it as spirit/element/monitor/task/script.js"*. Since goal/G49.31 (box v9: *"the monitor's task: its Run press calls the app's verb run"*) and goal/G49.32 (box v7: *"the old run kind goes"*, *"the monitor task's old-format reading"* with it) its button is Run alone, for a cgi app with a verb run; Cancel and Delete were the old run kind's.

`spirit.element.monitor.task.create(container, { id })`, `id` the app's job id, `spirit.app.<name>`; answers `{ destroy() }`.

Its test is `./script.js`: a real Chrome on a scratch node's face page, with three apps planted in the scratch tree: `zznewtask`, a cgi app with a verb run whose run publishes its progress (`{job: {state, name, done, total, text}}`), answers `{started}` at once and works on; `zzoldrun`, an app of the old node.run kind; and `zzface`, a face-only app of the new format.

## Requirements

- It loads through `spirit.requireScript` and places itself at `spirit.element.monitor.task`, with a `create`.
- For a cgi app with a verb run it shows a row form: the icon and the label of its `manifest.json`, and a Run button.
- For an app of the old node.run kind, a face-only app, or no app at all, it shows nothing.
- Pressed, Run is busy while the node is asked: disabled, with its turning mark (goal/G47.1, Q20).
- Pressed, Run calls the app's verb run: the line is the label and the text the run last published, `Zz New Task: new halfway`, and the button stays Run.
- Pressed again while that run goes, the node refuses it (goal/G49.31: a second run is refused at once), and the refusal is said below the bubble.
- Destroyed, it leaves its container empty.

## What would make it red

- A cgi app shown without its icon, its label or Run; anything shown for an old run app, a face-only app or no app.
- Run not busy after its press; a run's published text not on the line, or another button than Run.
- A second run let through, or its refusal not said.
- Anything left in the container after destroy.
- When its job ends the line says *finished*, *cancelled* or *failed* for five seconds, then the row is as it was before the run, the label alone and Run (goal/G49.70, Andy: *"when a job ends, the row form displays canceled|finished|failed for 5 seconds"*; the gaps and classify rows are this one). Its tests feed a running and an ended job to the page and wait out the five seconds: between four and eight in the test. A line that keeps the last words, or goes at once, or comes back with the same ended job, is what they try to break.
