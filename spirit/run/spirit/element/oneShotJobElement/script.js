'use strict';
// spirit/run/spirit/element/oneShotJobElement/script.js
// THE COMMON ELEMENT OF EVERY ONE-SHOT JOB APP (goal/G49.58, step 5; Andy, 2026-12-08 13:10: "make a fucking element that supplies all
// common parts, and then the jobs element only needs to fill that template"; 13:33: a type may supply the path of the element that
// gives it a face). Its test: ./test/script.js.
//
//   spirit.element.oneShotJobElement.create(host, { app, widgets }) -> { destroy() }
//     app      the job app's script path, spirit/app/<name>/script.js
//     widgets  optional exceptions, argument name -> an element's script path, drawn in place of the argument's own face
//
// IT WRAPS spirit.element.monitor.task, the run button and the status line ("no second run row, no second status line"), which it hands the
// arguments of the form as they stand at the press. The form is one field for each argument of the app's run verb (its run.json), by
// introSpector's fieldsOf and argsOf: the field's face is the element named for it in widgets, else the element its type names (the
// member face of the type), else a plain input. What it draws carries data-part: field:<argument>, run (the button), status (the line).
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  var S = window.spirit = window.spirit || {};
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26): the task, which is the button and the line, and introSpector, which says the form.
  var parts = Promise.all(['spirit/element/monitor/task/script.js', 'spirit/element/introSpector/script.js', 'spirit/element/fieldInput/script.js'].map(function (p) { return keepAnswer(p); }));
  // A PLAIN INPUT HOLDS TO THE TEXT TYPE (goal/G48.4: every input field validates by its type), as introSpector's fields do: the paragraph type,
  // required here by its full path.
  window.spirit.requireScript('spirit/type/string/paragraph/script.js');

  function create(host, options) {
    var app = String((options && options.app) || '');
    var widgets = (options && options.widgets && typeof options.widgets === 'object') ? options.widgets : {};
    var dir = app.replace(/\/script\.js$/, '');
    var box = document.createElement('div');
    box.style.overflow = 'clip';
    host.appendChild(box);
    var fieldsBox = document.createElement('div');
    var taskBox = document.createElement('div');
    box.appendChild(taskBox);
    var gone = false;
    var fields = [];
    var readers = {};
    var drawn = [];
    var task = null;

    // The element a path names, as spirit.requireScript hands it back.
    function element(path) { return Promise.resolve(S.requireScript(path)); }
    // The path of the face a type names: the member face of the type's module, '' for none.
    function faceOf(typePath) {
      var p = String(typePath || '').replace(/\?$/, '');
      if (!p) return Promise.resolve('');
      return Promise.resolve(S.requireScript(p)).then(function (t) { return t && typeof t.face === 'string' ? t.face : ''; }, function () { return ''; });
    }
    // One field of the form, in its own box: the label, then the face it is drawn by.
    function drawField(f, typePath) {
      var cell = document.createElement('div');
      cell.setAttribute('data-part', 'field:' + f.key);
      var label = document.createElement('label');
      label.textContent = f.key;
      cell.appendChild(label);
      var named = widgets[f.key] ? Promise.resolve(String(widgets[f.key])) : faceOf(typePath);
      return named.then(function (facePath) {
        if (!facePath) {
          var input = document.createElement('input');
          input.type = f.type === 'checkbox' ? 'checkbox' : f.type === 'number' ? 'number' : 'text';
          var FI = ANSWER['spirit/element/fieldInput/script.js'];
          if (FI && typeof FI.attach === 'function') FI.attach(input, 'spirit/type/string/paragraph/script.js'); else input.maxLength = 2048;
          cell.appendChild(input);
          readers[f.key] = function () { return f.type === 'checkbox' ? input.checked : input.value; };
          return cell;
        }
        return element(facePath).then(function (face) {
          // A field of a form is a closed field, never the pane (goal/G49.58; Andy, 2026-12-08 21:30: "THAT'S A FUCKING search.script:pane, not a fucking search.script:dropdown").
          var holder = document.createElement('span');
          cell.appendChild(holder);
          var made = face && typeof face.create === 'function' ? face.create(holder, { name: f.key, face: 'dropdown' }) : null;
          if (made) drawn.push(made);
          readers[f.key] = function () { return made && made.value !== undefined ? made.value : ''; };
          return cell;
        });
      });
    }
    // The arguments as the form stands: introSpector's argsOf, each typed as the verb declares.
    function args() {
      var texts = {};
      fields.forEach(function (f) { texts[f.key] = readers[f.key] ? readers[f.key]() : ''; });
      return ANSWER['spirit/element/introSpector/script.js'].argsOf(fields, texts);
    }
    function show() { if (!gone && !fieldsBox.parentNode) box.insertBefore(fieldsBox, taskBox); }

    Promise.all([parts, S.readyPromise]).then(function () {
      return Promise.resolve(S.requireScript('spirit/fs/script.js')).then(function (fs) { return fs.loadFile(dir + '/run.json'); });
    }).then(function (text) {
      var spec = null;
      try { spec = JSON.parse(String(text)); } catch (e) { spec = null; }
      var request = (spec && spec.request) || {};
      fields = ANSWER['spirit/element/introSpector/script.js'].fieldsOf(request);
      if (gone) return null;
      task = ANSWER['spirit/element/monitor/task/script.js'].create(taskBox, { id: dir.split('/').join('.'), args: args });
      return Promise.all(fields.map(function (f) { return drawField(f, request[f.key]); }));
    }).then(function (cells) {
      if (gone || !cells) return;
      cells.forEach(function (c) { fieldsBox.appendChild(c); });
      // The form is shown once the task has drawn its button, so what is on the page is whole; or after 3 seconds, for an app the task does not show.
      var until = Date.now() + 3000;
      (function wait() {
        if (gone) return;
        if (taskBox.querySelector('[data-part=run]') || Date.now() > until) { show(); return; }
        setTimeout(wait, 20);
      }());
    }).then(null, function () { /* an app that cannot be read: nothing to run */ });

    return {
      destroy: function () {
        gone = true;
        drawn.forEach(function (d) { try { if (d && typeof d.destroy === 'function') d.destroy(); } catch (e) { /* gone */ } });
        if (task && typeof task.destroy === 'function') task.destroy();
        task = null;
        if (box.parentNode) box.parentNode.removeChild(box);
      },
    };
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
