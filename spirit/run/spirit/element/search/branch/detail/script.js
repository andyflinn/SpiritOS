'use strict';
(function () {
  var S = window.spirit = window.spirit || {};

  function esc(s) { return S.escapeHtml(String(s == null ? '' : s)); }
  function verbsOf(branch) {
    if (!branch) return Promise.resolve({});
    var file = S.appParts(S.slashedPath(branch)).script;
    return Promise.resolve(S.requireScript(file)).then(function (b) {
      return b && b.verbs && typeof b.verbs === 'object' ? b.verbs : {};
    });
  }

  function create(host, options) {
    var o = options || {};
    var branch = String(o.branch || '');
    var gone = false;
    var box = document.createElement('div');
    box.className = 'branch-detail fill';
    if (box.style) box.style.overflow = 'auto';
    host.appendChild(box);
    verbsOf(branch).then(function (all) {
      if (gone) return;
      var verbs = Object.keys(all).sort();
      box.innerHTML = '<div class="branch-detail-name">' + esc(branch) + '</div>' + (verbs.length ? verbs.map(function (v) {
        var spec = all[v];
        var req = spec && typeof spec === 'object' ? Object.keys(spec) : [];
        return '<div class="branch-detail-verb" data-verb="' + esc(v) + '"><span class="branch-detail-path">' + esc(branch + '.' + v) + '</span> ' +
          '<span class="branch-detail-request">' + esc(req.length ? '{ ' + req.join(', ') + ' }' : '{}') + '</span></div>';
      }).join('') : '<div class="job-log-empty">no verbs</div>');
    }, function () { if (!gone) box.textContent = 'The branch ' + branch + ' could not be read.'; });
    return {
      destroy: function () {
        gone = true;
        if (box.parentNode) box.parentNode.removeChild(box);
      },
    };
  }

  module.exports = { create: create };
}());
