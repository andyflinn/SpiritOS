'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var S = window.spirit = window.spirit || {};
  var parts = keepAnswer('spirit/element/armingButton/script.js');

  function create(container) {
    var busy = false;
    var result = null;
    var gone = false;
    function esc(s) { return S.escapeHtml ? S.escapeHtml(String(s == null ? '' : s)) : String(s == null ? '' : s); }
    container.innerHTML = '';
    var body = document.createElement('div');
    body.className = 'stack';
    body.style.overflow = 'hidden';
    container.appendChild(body);

    function draw() {
      if (gone) return;
      var done = result && result.done;
      var failed = result && !result.done;
      body.innerHTML =
        '<div class="stat-tile wide">' +
          '<div class="label">Rotate this node\'s cipher key</div>' +
          '<div><b>When to use it:</b> you believe this node\'s cipher key has been copied or seen, ' +
            'for example because the box was broken into or a copy of its home went somewhere it should not.</div>' +
          '<div><b>What it does:</b> makes a new cipher key and throws the old one away. Your identity stays the ' +
            'same; only the key others seal to changes. The new card goes to every relay you are on at once, and ' +
            'peers pick it up the next time they post to you.</div>' +
          '<div><b>What it costs:</b> anything already sealed to the old key and still on its way cannot be ' +
            'opened. Peers who are offline catch up when they next post.</div>' +
          '<div><b>What it does not do:</b> protect what was sent before. Whoever holds the old key can still ' +
            'read anything they captured with it.</div>' +
          '<div class="job-manifest-note">It is a crisis measure, not a routine one.</div>' +
        '</div>' +
        (done
          ? '<div class="stat-tile wide"><div class="label">Rotated</div><div>This node\'s card is now number ' +
              esc(result.at) + ', handed to ' + esc(result.relays) + ' relay(s).</div></div>'
          : '<div class="start-job-form card"><button type="button" data-rotate' + (busy ? ' disabled' : '') + '>Rotate the key</button></div>') +
        '<div class="job-start-error">' + (failed ? esc(result.error || 'refused') : '') + '</div>';
      var b = body.querySelector('[data-rotate]');
      if (b) parts.then(function () {
        if (gone) return;
        ANSWER['spirit/element/armingButton/script.js'].attach(b, { label: 'Rotate the key', armedLabel: 'Rotate the key: press again', run: rotate });
      });
    }

    function rotate() {
      busy = true;
      draw();
      S.callOutcome(Promise.resolve(S.readyPromise).then(function () { return keepAnswer('spirit/script.js'); }).then(function (s) { return s['rotate.cipher']({}); })).then(function (r) {
        busy = false;
        result = r && r.status === 200 && r.body ? Object.assign({ done: true }, r.body) : { done: false, error: (r && r.body && (r.body.error || r.body.code)) || 'no answer' };
        draw();
      });
    }

    draw();
    return { destroy: function () { gone = true; container.innerHTML = ''; } };
  }

  module.exports = { create: create };
}());
