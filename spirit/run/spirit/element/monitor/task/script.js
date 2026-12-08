'use strict';
// spirit/run/spirit/element/monitor/task/script.js
// ONE RUN APP'S TASK, AS A ROW FORM (goal/G47.1). Andy: "new element spirit/element/monitor/task/script.js (to replace the run-job
// rowForm in app:detail) rowForm: <app-icon> "<app-name> + <status-message-while-running>" [run|cancel|delete]"; "yes make
// it an improvement on the current run-rowForm in app and isolate it as spirit/element/monitor/task/script.js". Its contract and
// its test: ./test/script.md and ./test/task.js.
//
//   spirit.element.monitor.task.create(container, { id }) -> { destroy() }
//     id   the app's job id, spirit.app.<name>: a run's job id is its app's route (spirit/job/engine/script.js, goal/G43.20)
//     args optional, a function giving the arguments of the run at the press (goal/G49.58, step 5: a one-shot job's form); none: {}
//     fields optional, an element drawn in the row's span before the line (the fields of that form)
//
// IT SHOWS ONLY FOR A CGI APP WITH A VERB run (goal/G49.31, box v9; goal/G49.32, box v7: the old node.run kind is gone, its last apps
// cgi apps now): an app whose folder holds manifest.json and cgi/script.js; for any other it draws nothing, as the app detail's other
// rows hide themselves. The icon and the name are that manifest's.
// THE LINE: the name, and the text the app's run last published on its job, {job: {state, text}} as its job's app object, the
// convention the job row's progress bar reads (goal/G29.14).
// THE BUTTON: always Run, a call of the app's verb run (its job stays open while the app is on); a run asked while one goes is the
// node's to refuse (already-running). A press is the rowForm's, so the button is busy until the node answers; a refusal is said
// below the bubble, the mounter's line. It follows its one job through the jobs branch's cache (spirit/job/client/script.js).
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // What it reads, it asks for itself, as it runs (goal/G49.9; rule/26).
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/rowForm/script.js');
  var S = window.spirit = window.spirit || {};
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26): the row form and the jobs branch's interface (which loads its cache).
  var parts = Promise.all(['spirit/element/rowForm/script.js', 'spirit/job/script.js'].map(function (p) { return S.requireScript(p); }).concat([Promise.resolve(window.spirit.readyPromise)]));
  var JOB = null;
  Promise.resolve(S.requireScript('spirit/job/script.js')).then(function (b) { JOB = b || null; }, function () { /* not there: no job */ });

  function create(container, options) {
    var id = String((options && options.id) || '');
    // The app's folder is its job id written with slashes (goal/G49.19; Andy: spirit.slashedPath, "just a formatting of a whole
    // path"), its manifest.json and cgi/script.js under it; never the id cut to a word.
    var dir = id ? S.slashedPath(id) : '';
    var name = dir ? dir.slice(dir.lastIndexOf('/') + 1) : '';
    var box = document.createElement('div');
    // It keeps what it holds inside (the general rules: overflow not visible), as the row form does.
    box.style.overflow = 'clip';
    container.appendChild(box);
    var gone = false;
    var off = null;
    var form = null;
    var said = null;
    var lineEl = null;
    var label = name;
    // THE INTERFACE ITS Run CALLS (goal/G49.31, box v9: "a Run press calls the app's verb run"): the app's script.js.
    var calls = S.appParts(dir).script;

    // goal/G49.23, box v22 Part 1 (Andy: "no spirit.dataStore"): the jobs are the reads of the job branch spirit.requireScript handed back, at its client.
    function cache() { return (JOB && JOB.client) || null; }
    function job() { var J = cache(); return J && typeof J.job === 'function' ? J.job(id) : null; }
    // The button's words, its last text: the busy mark stands left of them (busyButton.js), and stays.
    function word(b, text) {
      var t = null;
      for (var n = b.lastChild; n; n = n.previousSibling) if (n.nodeType === 3) { t = n; break; }
      if (t) { if (t.nodeValue !== text) t.nodeValue = text; } else b.appendChild(document.createTextNode(text));
    }
    function paint() {
      if (gone || !form) return;
      var j = job();
      var m = String((j && j.app && typeof j.app === 'object' && j.app.job && j.app.job.text) || '');
      var line = label + (m ? ': ' + m : '');
      if (lineEl && lineEl.textContent !== line) lineEl.textContent = line;
      word(form.button, 'Run');
    }
    function press() {
      said.textContent = '';
      return S.readyPromise.then(function () { return S.requireScript(calls); }).then(function (b) { return Promise.resolve(options && typeof options.args === 'function' ? options.args() : {}).then(function (a) { return b.run(a || {}); }); })
        .then(function () { paint(); }, function (e) { if (!gone) said.textContent = String((e && e.message) || e); });
    }

    // A CGI APP (goal/G49.31, box v9): its manifest.json holds its icon and label, and the cgi/script.js beside it (only its being there) says it is one.
    function parsed(text) { try { var v = JSON.parse(String(text)); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } }
    function facts(s) {
      var p = S.appParts(dir);
      return Promise.resolve(s.loadFile(p.manifest)).then(function (text) {
        var m = parsed(text);
        if (!m) return null;
        // Whether the app has a cgi script is asked of its stat, never read as text (goal/G49.58: no production code reads production code).
        return Promise.resolve(s.statFile(p.cgi)).then(function (there) { return there ? { label: m.label, icon: m.icon } : null; }, function () { return null; });
      }, function () { return null; });
    }
    if (name) {
      Promise.all([parts, S.readyPromise.then(function () { return S.requireScript('spirit/fs/script.js'); }).then(facts)]).then(function (r) {
        var it = r[1];
        if (gone || !it) return;
        label = String(it.label || name);
        form = ANSWER['spirit/element/rowForm/script.js'].create(box, { icon: it.icon || '▶️', button: 'Run', press: press });
        // What a mounter reads it by (goal/G49.58, step 5): the button that runs, the line that says.
        form.button.setAttribute('data-part', 'run');
        // The row's span holds, in order, the fields a mounter hands it (goal/G49.58, Andy 21:36: "YOU CAN'T PUT THE FUCKING DROPDOWN INTO THE ROW FORM???"),
        // then the line.
        if (options && options.fields && options.fields.nodeType === 1) form.span.appendChild(options.fields);
        lineEl = document.createElement('span');
        lineEl.setAttribute('data-part', 'status');
        form.span.appendChild(lineEl);
        said = document.createElement('div');
        box.appendChild(said);
        var J = cache();
        if (J && typeof J.watch === 'function') off = J.watch(function (changed) { if (!changed || changed === id) paint(); });
        paint();
      }).then(null, function () { /* a face that may not read the file: nothing to run */ });
    }

    return {
      destroy: function () {
        gone = true;
        if (typeof off === 'function') off();
        off = null;
        if (box.parentNode) box.parentNode.removeChild(box);
      },
    };
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
