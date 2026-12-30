'use strict';
(function () {
  var loaded = null;

  function attach(button, options) {
    var o = options || {};
    var given = o.label != null ? o.label : String(button.textContent || '');
    var labelOf = typeof given === 'function' ? function () { return String(given()); } : function () { return String(given); };
    var armedOf = typeof o.armedLabel === 'function' ? function () { return String(o.armedLabel()); } : function () { return o.armedLabel != null ? String(o.armedLabel) : labelOf() + '? Press again'; };
    var on = false;
    button.textContent = labelOf();

    var armedBy = null;
    var timer = null;
    var until = 0;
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
      until = 0;
      if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') document.removeEventListener('click', elsewhere);
      if (loaded === button) loaded = null;
      button.removeAttribute('data-armed');
      button.textContent = labelOf();
    }
    function arm(e) {
      if (loaded && loaded !== button && typeof loaded.disarm === 'function') loaded.disarm();
      on = true;
      loaded = button;
      armedBy = e || null;
      button.setAttribute('data-armed', 'true');
      button.textContent = armedOf();
      if (Number(o.disarmAfter) > 0) { until = Date.now() + Number(o.disarmAfter); timer = setTimeout(disarm, Number(o.disarmAfter)); }
      if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') document.addEventListener('click', elsewhere);
    }
    button.addEventListener('click', function (e) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      if (!on && !(typeof o.armWhen === 'function' && !o.armWhen())) { arm(e); return; }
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
    button.disarmsAt = function () { return until; };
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
