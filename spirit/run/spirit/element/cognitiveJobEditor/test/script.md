# spirit/element/cognitiveJobEditor/script.js, its test (goal/G49.59)

The app is `cognitiveJob`, its element `cognitiveJobEditor`. The cognitiveJobEditor follows the same model as the codeMirror based
text app: a file picker at the top, its files filtered to the jobs, and below it the editor. RowForms edit the variable parts of the job
json, the members of spirit.type.object.cognitiveJob besides the prompt: temperature and maxTokens; a save is checked as that type first, else
refused and nothing is written. A codeMirror element edits the prompt itself. The file search gains nothing: the job editor hands the file list, in its
existing option `accept`, a function that says yes to any app's cognitive/job/<name>.json, with flat on.

- `spirit.element.cognitiveJobEditor.create(container, { path })` answers `{ destroy }`; with no path it shows the picker.
- The picker lists the jobs by their paths, flat, no folder; no notes.json, no .md, no json outside a cognitive/job/ folder.
- A job opened shows its prompt in an editable CodeMirror and its temperature and maxTokens in fields of their own.
- Save writes the prompt, temperature and maxTokens as edited, only members of spirit.type.object.cognitiveJob; a value the type refuses
  (a temperature of 7) is refused, the file is as it was, and the editor says so.
- With no job open, the temperature and maxTokens fields are disabled: there is nothing to set them on, and a value typed there would be wiped by the job opened next; a job loaded enables them.
- Save pressed with no job open saves nothing and says *not saved: no job is open*: a press that does nothing must say why (the form rules fault a silent one).
- Its parts are found by `data-text` as the text app's are: `temperature`, `maxTokens`, `save` (the button) and `status` (the line below). These
  names are this test's guess for the box to confirm.
- Its test must try to break: a picker listing notes.json or a folder; a prompt shown read only; a field that saves a string; a save that lets a
  wrong temperature through; a save that drops the member it did not edit.
