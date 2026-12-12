'use strict';
(function () {
  var loaded = null;

  function attach(button, options) {
    var o = options || {};
    var label = o.label != null ? String(o.label) : String(button.textContent || '');
    var armedLabel = o.armedLabel != null ? String(o.armedLabel) : label + '? Press again';
    var on = false;
    button.textContent = label;

    var armedBy = null;
    var timer = null;
    function elsewhere(e) {
      if (!on || e === armedBy) return;
      var t = e && e.target;
      if (t && (t === button || (typeof button.contains === 'function' && button.contains(t)))) return;
      disarm();
    }
    function disarm() {
      if (!on) return;
      on = false;
      armedBy = null;
      if (timer) { clearTimeout(timer); timer = null; }
      if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') document.removeEventListener('click', elsewhere);
      if (loaded === button) loaded = null;
      button.removeAttribute('data-armed');
      button.textContent = label;
    }
    function arm(e) {
      if (loaded && loaded !== button && typeof loaded.disarm === 'function') loaded.disarm();
      on = true;
      loaded = button;
      armedBy = e || null;
      button.setAttribute('data-armed', 'true');
      button.textContent = armedLabel;
      if (Number(o.disarmAfter) > 0) timer = setTimeout(disarm, Number(o.disarmAfter));
      if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') document.addEventListener('click', elsewhere);
    }
    button.addEventListener('click', function (e) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      if (!on) { arm(e); return; }
      disarm();
      if (typeof o.run !== 'function') return;
      var answer = o.run();
      if (!answer || typeof answer.then !== 'function') return;
      button.disabled = true;
      var mark = document.createElement('span');
      mark.className = 'shell-busy';
      button.insertBefore(mark, button.firstChild);
      var plain = function () { if (mark.parentNode === button) button.removeChild(mark); button.disabled = false; };
      answer.then(plain, plain);
    });
    button.disarm = disarm;
    button.armed = function () { return on; };
    return button;
  }

  function create(container, options) {
    var o = options || {};
    var button = document.createElement('button');
    button.type = 'button';
    button.textContent = String(o.label == null ? '' : o.label);
    if (o.title) button.title = String(o.title);
    if (o.className) button.className = String(o.className);
    if (button.style) button.style.overflow = 'hidden';
    container.appendChild(button);
    return attach(button, o);
  }

  module.exports = { create: create, attach: attach };
}());
