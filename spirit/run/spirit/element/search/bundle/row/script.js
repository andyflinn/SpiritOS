'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/bundle/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  if (window.spirit.requireScript) window.spirit.requireScript('spirit/element/row/script.js');

  var storeReady = Promise.resolve(window.spirit.readyPromise);
  function bundleReads() { var b = window.spirit.requireScript('spirit/bundle/script.js'); return (b && b.client) || null; }
  var authReady = Promise.all([window.spirit.requireScript('spirit/bundle/script.js'), storeReady]).then(function () { return bundleReads(); });
  var bundles = null;
  function dispatch(idx) {
    var off = null;
    var gone = false;
    function listen(B) {
      if (gone || !B || off) return;
      off = B.watch(function (key, v) {
        if (!key || !v) return;
        idx.forKey(key).forEach(function (el) { el.apply({ label: String(v.label || ''), owner: String(v.owner || 'node') }); });
      });
    }
    listen(bundleReads());
    if (!off) authReady.then(listen);
    return function () { gone = true; if (off) off(); off = null; };
  }
  function index() {
    bundles = bundles || window.spirit.requireScript('spirit/element/row/script.js').index(dispatch);
    return bundles;
  }

  function esc(s) {
    var f = window.spirit && spirit.escapeHtml;
    return f ? f(s) : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function create(row) {
    var r = row || {};
    var owner = String(r.owner || 'node');
    var label = String(r.label || '');
    return window.spirit.requireScript('spirit/element/row/script.js').create({
      kind: 'bundle',
      key: owner + '\n' + label,
      index: index(),
      row: { owner: owner, label: label },
      fields: [
        { name: 'label', paint: function (v) { return esc(v.label); } },
        { name: 'owner', paint: function (v) { return esc(v.owner); } },
      ],
    });
  }

  module.exports = { create: create };
}());
