'use strict';

(function () {
  function unloaded(p, e) { return p + ' could not be loaded: ' + ((e && e.message) || String(e)); }
  var known = Object.create(null);
  var asking = Object.create(null);
  function nameFor(key) {
    if (!asking[key]) {
      asking[key] = spirit.readyPromise.then(function () { return spirit.requireScript('spirit/contact/script.js'); }).then(function (s) { if (s instanceof Error) throw s; return s.get({ key: key }); }).then(function (body) {
        var person = body && body.person;
        if (person && typeof person.caption === 'string') known[key] = person.caption;
        return known[key] || '';
      }, function () { return ''; }).then(function (name) { delete asking[key]; return name; });
    }
    return asking[key];
  }

  function createContactLabel(options) {
    options = options || {};
    var key = String(options.key || '');
    var editable = options.editable === true;
    var caption = typeof options.caption === 'string' ? options.caption : '';
    if (caption) known[key] = caption;
    else if (known[key]) caption = known[key];
    var unanswered = !caption;
    var editing = null;

    var root = document.createElement('span');
    root.className = 'contact-label' + (editable ? ' contact-label-editable' : '') +
      (options.className ? ' ' + options.className : '');
    if (root.style) root.style.overflow = 'hidden';
    var text = document.createElement('span');
    text.className = 'contact-label-text';
    root.appendChild(text);
    var why = document.createElement('span');
    why.className = 'contact-label-error';
    root.appendChild(why);

    function draw() {
      text.textContent = caption || (unanswered ? '' : key);
    }

    function close() {
      if (!editing) return;
      if (editing.parentNode) editing.parentNode.removeChild(editing);
      editing = null;
      text.hidden = false;
      why.textContent = '';
    }

    function save(typed) {
      var name = String(typed || '').trim();
      if (!name) return;
      Promise.resolve(spirit.requireScript('spirit/type/string/label/script.js')).then(function (L) {
        if (L instanceof Error) { why.textContent = L.message; return; }
        var bad = '';
        try { L.isValid(name); } catch (e) { bad = (e && e.message) || 'not a label'; }
        if (bad) { why.textContent = bad; return; }
        spirit.readyPromise.then(function () { return spirit.requireScript('spirit/contact/script.js'); }).then(function (s) { if (s instanceof Error) throw s; return s.label({ publicKey: key, myLabel: name }); }).then(function (body) {
          caption = (body && typeof body.caption === 'string') ? body.caption : name;
          known[key] = caption;
          close();
          draw();
        }, function (e) { why.textContent = (e && e.message) || 'not renamed'; });
      }, function (e) { why.textContent = unloaded('spirit/type/string/label/script.js', e); });
    }

    function open() {
      if (editing) return;
      editing = document.createElement('input');
      editing.type = 'text';
      editing.className = 'contact-label-input';
      editing.value = caption;
      var input = editing;
      Promise.resolve(spirit.requireScript('spirit/element/fieldInput/script.js')).then(function (FI) { if (FI instanceof Error) { why.textContent = FI.message; return; } if (editing === input) FI.attach(input, 'spirit/type/string/label/script.js'); }, function (e) { why.textContent = unloaded('spirit/element/fieldInput/script.js', e); });
      editing.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
          if (event.preventDefault) event.preventDefault();
          save(editing.value);
        } else if (event.key === 'Escape') {
          close();
        }
      });
      editing.addEventListener('click', function (event) { if (event.stopPropagation) event.stopPropagation(); });
      text.hidden = true;
      root.insertBefore ? root.insertBefore(editing, why) : root.appendChild(editing);
      if (editing.focus) editing.focus();
      if (editing.select) editing.select();
    }

    if (editable) root.addEventListener('click', open);

    var placed = false;
    function onRename(event) {
      if (root.isConnected === true) placed = true;
      else if (root.isConnected === false && placed) {
        document.removeEventListener('contact.rename', onRename);
        return;
      }
      var d = (event && event.detail) || {};
      if (d.key !== key || typeof d.caption !== 'string') return;
      known[key] = d.caption;
      caption = d.caption;
      draw();
    }
    document.addEventListener('contact.rename', onRename);

    draw();
    if (!caption && key) {
      nameFor(key).then(function (name) {
        unanswered = false;
        if (!caption) caption = name;
        draw();
      });
    }
    return root;
  }

  module.exports = { create: function (container, options) { var root = createContactLabel(options); container.appendChild(root); return root; } };
})();
