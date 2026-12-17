'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all(['spirit/element/monitor/task/script.js', 'spirit/element/introSpector/script.js', 'spirit/element/fieldInput/script.js'].map(function (p) { return keepAnswer(p); }));
  window.spirit.requireScript('spirit/type/string/paragraph/script.js');

  function create(host, options) {
    var app = String((options && options.app) || '');
    var widgets = (options && options.widgets && typeof options.widgets === 'object') ? options.widgets : {};
    var dir = app.replace(/\/script\.js$/, '');
    var box = document.createElement('div');
    box.style.overflow = 'clip';
    host.appendChild(box);
    var fieldsBox = document.createElement('span');
    fieldsBox.style.cssText = 'display:inline-flex;align-items:center';
    var taskBox = document.createElement('div');
    box.appendChild(taskBox);
    var gone = false;
    var fields = [];
    var readers = {};
    var drawn = [];
    var task = null;

    function element(path) { return Promise.resolve(S.requireScript(path)); }
    function faceOf(typePath) {
      var p = String(typePath || '').replace(/\?$/, '');
      if (!p) return Promise.resolve('');
      return Promise.resolve(S.requireScript(p)).then(function (t) { return t && typeof t.face === 'string' ? t.face : ''; }, function () { return ''; });
    }
    function drawField(f, typePath) {
      var cell = document.createElement('span');
      cell.style.cssText = 'display:inline-flex;align-items:center';
      cell.setAttribute('data-part', 'field:' + f.key);
      var label = document.createElement('label');
      label.textContent = f.key;
      cell.appendChild(label);
      cell.appendChild(document.createTextNode(' '));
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
          var holder = document.createElement('span');
          cell.appendChild(holder);
          var chosen = '';
          var made = face && typeof face.create === 'function' ? face.create(holder, { name: f.key, face: 'dropdown', pick: function (row, key) { chosen = row && key ? String(key) : ''; } }) : null;
          if (made) drawn.push(made);
          readers[f.key] = function () { return made && made.value !== undefined ? made.value : chosen; };
          return cell;
        });
      });
    }
    function args() {
      var texts = {};
      fields.forEach(function (f) { texts[f.key] = readers[f.key] ? readers[f.key]() : ''; });
      return ANSWER['spirit/element/introSpector/script.js'].argsOf(fields, texts);
    }

    Promise.all([parts, S.readyPromise]).then(function () {
      return Promise.resolve(S.requireScript('spirit/fs/script.js')).then(function (fs) { return fs.loadFile(dir + '/run.json'); });
    }).then(function (text) {
      var spec = null;
      try { spec = JSON.parse(String(text)); } catch (e) { spec = null; }
      var asked = spec && spec.request;
      if (typeof asked !== 'string') return asked || {};
      var typePath = asked.replace(/\?$/, '');
      return Promise.resolve(S.requireScript(typePath)).then(function (T) { return (T && T.members) || {}; }, function () { return {}; });
    }).then(function (request) {
      fields = ANSWER['spirit/element/introSpector/script.js'].fieldsOf(request).filter(function (f) { return !/\?$/.test(String(request[f.key])); });
      if (gone) return null;
      task = ANSWER['spirit/element/monitor/task/script.js'].create(taskBox, { id: dir.split('/').join('.'), args: args, fields: fieldsBox, button: options && options.button, quiet: options && options.quiet });
      return Promise.all(fields.map(function (f) { return drawField(f, request[f.key]); }));
    }).then(function (cells) {
      if (gone || !cells) return;
      cells.forEach(function (c) { fieldsBox.appendChild(c); fieldsBox.appendChild(document.createTextNode(' ')); });
    }).then(null, function () {  });

    return {
      destroy: function () {
        gone = true;
        drawn.forEach(function (d) { try { if (d && typeof d.destroy === 'function') d.destroy(); } catch (e) {  } });
        if (task && typeof task.destroy === 'function') task.destroy();
        task = null;
        if (box.parentNode) box.parentNode.removeChild(box);
      },
    };
  }

  module.exports = { create: create };
}());
