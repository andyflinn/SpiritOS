'use strict';
// spirit/run/spirit/element/monitor/task/script.js
// ONE RUN APP'S TASK, AS A ROW FORM (goal/G47.1). Andy: "new element spirit/element/monitor/task/script.js (to replace the run-job
// rowForm in app:detail) rowForm: <app-icon> "<app-name> + <status-message-while-running>" [run|cancel|delete]"; "yes make
// it an improvement on the current run-rowForm in app and isolate it as spirit/element/monitor/task/script.js". Its contract and
// its test: ./test/script.md and ./test/task.js.
//
//   spirit.required.spirit.element.monitor.task.create(container, { id }) -> { destroy() }
//     id   the app's job id, spirit.app.<name>: a run's job id is its app's route (spirit/job/engine/script.js, goal/G43.20)
//
// IT SHOWS ONLY FOR A RUN APP: an app whose spirit/app/<name>/<name>.json says node.run; for any other it draws nothing, as
// the app detail's other rows hide themselves. The icon and the name are that manifest's identity.
// THE LINE: the name, and while its job runs, the text the app last published of its progress, {job: {state, name, done,
// total, text}} as its job's app object, the convention the job row's progress bar reads (goal/G29.14,
// spirit/element/search/job/row/script.js), else "running"; once ended, its status.
// THE BUTTON: Run while the app has no job; else Cancel or Delete, decided by the jobs detail's rule, the job row element's
// actionOf (wsl: "the Jobs detail already decides Cancel against Delete from a job's state, so task.js should take that rule
// from there, not write a second one"). A press is the rowForm's, so the button is busy until the node answers; a refusal is
// said below the bubble, the mounter's line. It follows its one job through the jobs family's cache (spirit/job/client/script.js).
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its spirit.required place).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // What it reads, it asks for itself, as it runs (goal/G49.9; rule/26).
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/job/row/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/rowForm/script.js');
  var S = window.spirit = window.spirit || {};
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26): the row form, the jobs family's interface (which loads its cache), and the
  // job row element that holds the Cancel or Delete rule.
  var parts = Promise.all(['spirit/element/rowForm/script.js', 'spirit/job/script.js', 'spirit/element/search/job/row/script.js'].map(function (p) { return S.requireScript(p); }).concat([Promise.resolve(window.spirit.readyPromise)]));
  var JOB = null;
  Promise.resolve(S.requireScript('spirit/job/script.js')).then(function (b) { JOB = b || null; }, function () { /* not there: no job */ });
  var WORD = { run: 'Run', cancel: 'Cancel', 'delete': 'Delete' };

  function create(container, options) {
    var id = String((options && options.id) || '');
    // The app's folder is its job id written with slashes (goal/G49.19; Andy: spirit.slashedPath, "just a formatting of a whole
    // path"), its own files the folder's own name's .js and .json; never the id cut to a word.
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
    var label = name;
    // WHAT IT RUNS (goal/G49.29, box v15): a new one-shot job's run/script.js, an old one's <name>.js; known once its file is read.
    var runs = dir + '/' + name + '.js';
    // A CGI APP'S Run IS A CALL OF ITS VERB run (goal/G49.31, box v9: "a Run press calls the app's verb run"): its job stays open while
    // the app is on, so its button is always Run, a run going refusing another (already-running), and its line the run's last word.
    var cgi = false;

    // goal/G49.23, box v22 Part 1 (Andy: "no spirit.dataStore"): the jobs are the reads of the job branch spirit.requireScript handed back, at its client.
    function cache() { return (JOB && JOB.client) || null; }
    function job() { var J = cache(); return J && typeof J.job === 'function' ? J.job(id) : null; }
    function actionOf(j) { return j ? ANSWER['spirit/element/search/job/row/script.js'].actionOf(j) : 'run'; }
    function messageOf(j) {
      if (!j) return '';
      var a = actionOf(j);
      if (a === 'cancel') { var c = j.app && typeof j.app === 'object' ? j.app.job : null; return c && c.text ? String(c.text) : 'running'; }
      return String(j.status || '');
    }
    // The button's words, its last text: the busy mark stands left of them (busyButton.js), and stays.
    function word(b, text) {
      var t = null;
      for (var n = b.lastChild; n; n = n.previousSibling) if (n.nodeType === 3) { t = n; break; }
      if (t) { if (t.nodeValue !== text) t.nodeValue = text; } else b.appendChild(document.createTextNode(text));
    }
    function paint() {
      if (gone || !form) return;
      var j = job();
      var a = cgi ? 'run' : actionOf(j);
      var m = cgi ? String((j && j.app && j.app.job && j.app.job.text) || '') : messageOf(j);
      var line = label + (m ? ': ' + m : '');
      if (form.span.textContent !== line) form.span.textContent = line;
      form.button.style.display = a ? '' : 'none';
      if (a) word(form.button, WORD[a]);
    }
    function press() {
      said.textContent = '';
      if (cgi) {
        return S.readyPromise.then(function () { return S.requireScript(runs); }).then(function (b) { return b.run({}); })
          .then(function () { paint(); }, function (e) { if (!gone) said.textContent = String((e && e.message) || e); });
      }
      var a = actionOf(job());
      return S.readyPromise.then(function () { return S.requireScript('spirit/job/script.js'); }).then(function (j) {
        if (a === 'run') return j.create({ command: 'node', args: JSON.stringify([runs]) });
        if (a === 'cancel') return j.cancel({ id: id });
        if (a === 'delete') return j['delete']({ id: id });
        return null;
      }).then(function () { paint(); }, function (e) { if (!gone) said.textContent = String((e && e.message) || e); });
    }

    // A NEW CGI APP FIRST (goal/G49.31, box v9; G49.29's run/script.js is gone): its manifest.json holds its icon and label, and its
    // cgi/script.js says it is one, Run calling its script.js's verb run; an old run app's <name>.json says node.run and holds them in
    // identity, Run starting its script as before.
    function parsed(text) { try { var v = JSON.parse(String(text)); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } }
    function facts(s) {
      var p = S.appParts(dir);
      var old = function () {
        return Promise.resolve(s.loadFile(dir + '/' + name + '.json')).then(function (text) {
          var j = parsed(text);
          if (!j || !(j.node && j.node.run === true)) return null;
          var identity = j.identity || {};
          return { runs: dir + '/' + name + '.js', label: identity.label, icon: identity.icon };
        });
      };
      return Promise.resolve(s.loadFile(p.manifest)).then(function (text) {
        var m = parsed(text);
        if (!m) return old();
        return Promise.resolve(s.loadFile(p.cgi)).then(function (code) { return code ? { runs: p.script, cgi: true, label: m.label, icon: m.icon } : null; }, function () { return null; });
      }, old);
    }
    if (name) {
      Promise.all([parts, S.readyPromise.then(function () { return S.requireScript('spirit/fs/script.js'); }).then(facts)]).then(function (r) {
        var it = r[1];
        if (gone || !it) return;
        runs = it.runs;
        cgi = it.cgi === true;
        label = String(it.label || name);
        form = ANSWER['spirit/element/rowForm/script.js'].create(box, { icon: it.icon || '▶️', button: 'Run', press: press });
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
