'use strict';
(function () {
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/fs/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () {}); });
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || null : null; }
var JOB = /\/cognitive\/job\/[^/]+\.json$/;
var TYPE = 'spirit/type/object/cognitiveJob/script.js';
if (window.spirit && typeof window.spirit.requireScript === 'function') {
  Promise.resolve(window.spirit.requireScript('spirit/type/number/temperature/script.js')).catch(function () {});
  Promise.resolve(window.spirit.requireScript('spirit/type/number/count/script.js')).catch(function () {});
}
var TYPES = [TYPE, 'spirit/type/string/fileContent/script.js', 'spirit/type/number/temperature/script.js', 'spirit/type/number/count/script.js'];
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var parts = null;
  function load() {
    if (!parts) parts = Promise.all(['spirit/element/rowForm/script.js', 'spirit/element/fieldInput/script.js', 'spirit/element/search/file/script.js', 'spirit/element/codeEditor/script.js', 'spirit/fs/script.js'].concat(TYPES).map(keepAnswer));
    return parts;
  }
  load();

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
      inputT.disabled = inputM.disabled = true;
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
        inputs.temperature.disabled = inputs.maxTokens.disabled = true;
        current = path;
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
          inputs.temperature.disabled = inputs.maxTokens.disabled = false;
          return ANSWER['spirit/element/codeEditor/script.js'].create(place, { mode: 'edit', text: typeof job.prompt === 'string' ? job.prompt : '', path: 'prompt.txt' });
        }).then(function (v) { if (v && current === path && !gone) { view = v; status.textContent = 'loaded'; } }, function (e) {
          status.textContent = 'not loaded: ' + ((e && e.message) || e);
        });
      }

      press = function () {
        if (!current || !view) { status.textContent = 'not saved: no job is open'; return null; }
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

  module.exports = { create: create };
}());
