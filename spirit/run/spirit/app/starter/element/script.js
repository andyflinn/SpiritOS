'use strict';
(function () {
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var S = window.spirit = window.spirit || {};

  function row(label, value) {
    var d = document.createElement('div');
    var b = document.createElement('b');
    var s = document.createElement('span');
    b.textContent = label + ': ';
    s.textContent = value;
    d.appendChild(b);
    d.appendChild(s);
    return d;
  }

  function create(container) {
    var gone = false;
    var box = document.createElement('div');
    box.className = 'fill stack';
    box.style.overflow = 'auto';
    box.textContent = 'asking this node what it is…';
    container.innerHTML = '';
    container.appendChild(box);
    S.callOutcome(Promise.resolve(S.readyPromise).then(function () { return S.requireScript('spirit/script.js'); }).then(function (s) { return s.card({}); })).then(function (r) {
      if (gone) return;
      box.textContent = '';
      var card = r && r.status === 200 ? r.body : null;
      if (!card) { box.appendChild(row('refused', String((r && r.body && r.body.error) || 'no answer'))); return; }
      box.appendChild(row('node', String(card.name || '')));
      box.appendChild(row('description', String(card.description || '')));
    });
    return { destroy: function () { gone = true; container.innerHTML = ''; } };
  }

  module.exports = { create: create };
}());
}());
