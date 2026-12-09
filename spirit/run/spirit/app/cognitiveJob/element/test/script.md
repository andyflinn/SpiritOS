# spirit/app/cognitiveJob/element/script.js, its test (goal/G49.59, box v21)

*"names: the app is 'cognitiveJob', its element is 'cognitiveJobEditor'"*; *"this app will be a shell only and be a simple wrapper for the new element
spirit.element.cognitiveJobEditor"*.

- manifest.json names an icon and a label (the icon and the label are cw's to choose).
- element/script.js hands out `create(container, opts)` answering `{ destroy }`; it loads spirit/element/cognitiveJobEditor/script.js and holds no
  editor of its own: no CodeMirror, temperature, maxTokens or save in it.
- Mounted, the editor's picker is in the container; destroy leaves it empty.
- Its test must try to break: an app that draws an editor of its own; one that does not load the element; a destroy that leaves the picker.
