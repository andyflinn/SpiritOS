'use strict';
(function () {

  function attach(button, options) {
    var o = options || {};
    var busy = false;
    function done() {
      busy = false;
      var mark = button.querySelector('.shell-busy');
      if (mark) button.removeChild(mark);
      button.disabled = false;
    }
    button.addEventListener('click', function (e) {
      if (busy) { if (e && e.stopImmediatePropagation) e.stopImmediatePropagation(); return; }
      busy = true;
      var answer;
      try { answer = typeof o.run === 'function' ? o.run() : null; } catch (err) { busy = false; return; }
      if (!answer || typeof answer.then !== 'function') { busy = false; return; }
      button.disabled = true;
      var mark = document.createElement('span');
      mark.className = 'shell-busy';
      button.insertBefore(mark, button.firstChild);
      answer.then(done, done);
    });
    return button;
  }

  function create(container, options) {
    var o = options || {};
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = o.label == null ? '' : String(o.label);
    if (o.title) b.title = String(o.title);
    if (o.className) b.className = String(o.className);
    if (b.style) b.style.overflow = 'hidden';
    container.appendChild(b);
    return attach(b, o);
  }

  module.exports = { create: create, attach: attach };
}());
