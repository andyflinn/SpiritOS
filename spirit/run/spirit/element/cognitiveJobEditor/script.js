'use strict';
// IN A FUNCTION OF ITS OWN (goal/G49.23; the browser rule "it does not pollute the window namespace"): a page may load this file by a
// plain script tag, so nothing it declares stands on the window; what it hands out goes through module.exports.
(function () {
// spirit/run/spirit/element/cognitiveJobEditor/script.js
// THE COGNITIVE JOB EDITOR, AN ELEMENT (goal/G49.59, box v21; Andy, 2026-12-09: "the cognitiveJobEditor follows the same model as our codeMirror based
// \"text\" app: the same ideas, a file picker at the top, its files filtered to those jobs, and below it the editor"). A job is a file
// <branch>/cognitive/job/<name>.json, what spirit.type.object.cognitiveJob says: the prompt, and optionally a temperature and a token limit. Its test: ./test/script.js.
//
//   spirit.element.cognitiveJobEditor.create(container, { path }) -> { destroy() }
//     path   a job to open at once; with none the picker shows and the job is chosen from it
//
// THE PICKER is the file list (spirit/element/search/file) in its dropdown, handed its existing option accept as a function that says yes to a file whose path
// ends in /cognitive/job/<name>.json, with flat on, so it lists those jobs only. THE PROMPT is edited in the codeMirror element (edit mode); THE TWO OTHER MEMBERS,
// temperature and maxTokens, are fields of their own (data-text temperature, maxTokens), empty for a member the job does not have. A SAVE IS CHECKED AS THE TYPE FIRST
// (spirit.checkArgs): a job the type refuses is refused, nothing is written, and the line below the row says what the type said. What is written is the members of
// the type alone (goal/G49.59: "a save is checked as that type first, else refused and nothing is written"). What the node says of a refused save is said as it is (rule/19).
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/fs/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () {}); });
// A new-shape branch carries its rows as client, an old-shape one as data.
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || null : null; }
var JOB = /\/cognitive\/job\/[^/]+\.json$/;
var TYPE = 'spirit/type/object/cognitiveJob/script.js';
// The types of its fields and of what it saves, each required by its full path, as the browser rules say.
if (window.spirit && typeof window.spirit.requireScript === 'function') {
  Promise.resolve(window.spirit.requireScript('spirit/type/number/temperature/script.js')).catch(function () {});
  Promise.resolve(window.spirit.requireScript('spirit/type/number/count/script.js')).catch(function () {});
}
var TYPES = [TYPE, 'spirit/type/string/fileContent/script.js', 'spirit/type/number/temperature/script.js', 'spirit/type/number/count/script.js'];
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  var parts = null;
  function load() {
    if (!parts) parts = Promise.all(['spirit/element/rowForm/script.js', 'spirit/element/fieldInput/script.js', 'spirit/element/search/file/script.js', 'spirit/element/codeMirror.js', 'spirit/fs/script.js'].concat(TYPES).map(keepAnswer));
    return parts;
  }
  load();

  // A MEMBER'S FIELD TEXT AS THE VALUE IT STANDS FOR: '' leaves the member out, a number is a number, anything else is kept as text for the type to refuse.
  function member(text) {
    var t = String(text == null ? '' : text).trim();
    if (t === '') return undefined;
    var n = Number(t);
    return isNaN(n) ? t : n;
  }

  function create(container, opts) {
    var o = opts || {};
    var gone = false;
    var picker = null;
    var view = null;
    var current = '';
    var off = function () {};
    var saving = false;
    container.innerHTML = '';
    var box = document.createElement('div');
    box.className = 'fill';
    box.style.overflow = 'hidden';
    container.appendChild(box);

    load().then(function () {
      if (gone) return;
      var press = null;
      var row = ANSWER['spirit/element/rowForm/script.js'].create(box, { icon: '🧠', button: 'Save', press: function () { return press ? press() : null; } });
      row.button.setAttribute('data-text', 'save');
      var fields = document.createElement('div');
      fields.className = 'job-manifest-note';
      var inputs = {};
      // Each field names its type by its file's full path (fieldInput.attach); the field's text is judged as that type when saved.
      var labelT = document.createElement('label');
      labelT.textContent = 'temperature ';
      var inputT = document.createElement('input');
      inputT.type = 'text';
      inputT.size = 8;
      inputT.setAttribute('data-text', 'temperature');
      ANSWER['spirit/element/fieldInput/script.js'].attach(inputT, 'spirit/type/number/temperature/script.js');
      labelT.appendChild(inputT);
      fields.appendChild(labelT);
      inputs.temperature = inputT;
      var labelM = document.createElement('label');
      labelM.textContent = ' maxTokens ';
      var inputM = document.createElement('input');
      inputM.type = 'text';
      inputM.size = 8;
      inputM.setAttribute('data-text', 'maxTokens');
      ANSWER['spirit/element/fieldInput/script.js'].attach(inputM, 'spirit/type/number/count/script.js');
      labelM.appendChild(inputM);
      fields.appendChild(labelM);
      inputs.maxTokens = inputM;
      box.appendChild(fields);
      var status = document.createElement('div');
      status.className = 'job-manifest-note';
      status.setAttribute('data-text', 'status');
      box.appendChild(status);
      var place = document.createElement('div');
      place.className = 'text-view fill';
      place.setAttribute('data-text', 'view');
      box.appendChild(place);

      function edit(path) {
        if (view && typeof view.destroy === 'function') view.destroy();
        view = null;
        off();
        place.innerHTML = '';
        status.textContent = '';
        inputs.temperature.value = '';
        inputs.maxTokens.value = '';
        current = path;
        // WHAT IT SAVES, IT LISTENS FOR (goal/G41.27, as the text app does): the file's row in the node's tree, as the fs branch's cache keeps it; its own save is
        // "saved" once the tree has it, any other change of the file "changed on disk".
        off = keptRows('spirit/fs/script.js') ? keptRows('spirit/fs/script.js').watch(path, function (r) {
          if (!r || gone || current !== path) return;
          status.textContent = saving ? 'saved' : 'changed on disk';
          saving = false;
        }) : function () {};
        Promise.resolve(ANSWER['spirit/fs/script.js'].loadFile(path)).then(function (text) {
          if (gone || current !== path) return null;
          if (text === null) { status.textContent = 'not loaded: no such file'; return null; }
          var job = null;
          try { job = JSON.parse(text); } catch (e) { status.textContent = 'not loaded: not json'; return null; }
          if (!job || typeof job !== 'object' || Array.isArray(job)) { status.textContent = 'not loaded: not a job'; return null; }
          if (job.temperature !== undefined) inputs.temperature.value = String(job.temperature);
          if (job.maxTokens !== undefined) inputs.maxTokens.value = String(job.maxTokens);
          return ANSWER['spirit/element/codeMirror.js'].create(place, { mode: 'edit', text: typeof job.prompt === 'string' ? job.prompt : '', path: 'prompt.txt' });
        }).then(function (v) { if (v && current === path && !gone) { view = v; status.textContent = 'loaded'; } }, function (e) {
          status.textContent = 'not loaded: ' + ((e && e.message) || e);
        });
      }

      // SAVE IS ROWFORM'S PRESS: what the node answers is handed back, so the button is busy until it comes. The job is judged as its type FIRST.
      press = function () {
        if (!current || !view) return null;
        var job = { prompt: view.value() };
        var t = member(inputs.temperature.value), m = member(inputs.maxTokens.value);
        if (t !== undefined) job.temperature = t;
        if (m !== undefined) job.maxTokens = m;
        var fault = window.spirit.checkArgs('job', { job: TYPE }, { job: job });
        if (fault) {
          status.textContent = 'not saved: ' + ((fault.body && (fault.body.error || fault.body.code)) || fault.error || fault.code || 'the job is refused by its type');
          return null;
        }
        status.textContent = 'saving…';
        saving = true;
        return Promise.resolve(ANSWER['spirit/fs/script.js'].saveFile(current, JSON.stringify(job, null, 2) + '\n')).then(function (r) {
          if (r && r.ok === false) { saving = false; status.textContent = 'save failed: ' + (r.reason || ''); }
        }, function (e) { saving = false; status.textContent = 'save failed: ' + ((e && e.message) || e); });
      };

      // THE PICKER in the row: the file list as a dropdown, flat, accepting a job file alone.
      picker = ANSWER['spirit/element/search/file/script.js'].create(row.span, {
        face: 'dropdown',
        placeholder: 'open a job…',
        name: function () { return 'open a job…'; },
        flat: true,
        accept: function (r) { return !!r && JOB.test(String(r.path || r.key || '')); },
        pick: function (r, key) { if (r && r.kind === 'file') edit(key); },
      });
      if (o.path) edit(String(o.path));
    }, function () { box.textContent = 'The job editor could not be loaded.'; });

    return {
      destroy: function () {
        gone = true;
        off();
        if (view && typeof view.destroy === 'function') view.destroy();
        view = null;
        if (picker && typeof picker.destroy === 'function') picker.destroy();
        picker = null;
        container.innerHTML = '';
      },
    };
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
