'use strict';
// spirit/run/spirit/element/search/api/detail/script.js
// ONE BRANCH'S VERBS, THE API SEARCH'S DETAIL (goal/G43.32; Andy: "uniformity, in the search elements and their folders,
// contain list, row an detail elements."): what a branch is: each verb it serves and the fields its request takes. It shows; it
// asks nothing and changes nothing. Its contract and its test:
// ./test/script.md and ./test/detail.js.
// THE VERBS FROM THE BRANCH'S OWN SCRIPT ON THIS NODE (goal/G49.41; Andy: "whether the introspector asks it's own node or any other
// node.... the verbs ALWAYS come from the local node's <branch>/script.js and are cached in the clients spirit object at their
// appropriate paths, the same path for local node OR peers"): the branch's script.js, required by its path, hands out its verbs,
// each with the fields it takes; a peer's branch is read the same way. No api tree, no index of one.
//
//   spirit.required.spirit.element.search.api.detail.create(host, { branch }) -> { destroy() }
//     branch   the branch's spirit path, spirit.fs or spirit.app.desk
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its spirit.required place).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  var S = window.spirit = window.spirit || {};

  function esc(s) { return S.escapeHtml(String(s == null ? '' : s)); }
  // A branch's script.js, by the branch's path: its verbs, { <verb>: { <field>: <type path> } }, each as it lists them (goal/G49.25:
  // "DEBUG is offered as any verb").
  function verbsOf(branch) {
    // No branch named, no file to ask for.
    if (!branch) return Promise.resolve({});
    var dir = typeof S.slashedPath === 'function' ? S.slashedPath(branch) : String(branch).split('.').join('/');
    return Promise.resolve(keepAnswer(dir + '/script.js')).then(function (b) {
      return b && b.verbs && typeof b.verbs === 'object' ? b.verbs : {};
    });
  }

  function create(host, options) {
    var o = options || {};
    var branch = String(o.branch || '');
    var gone = false;
    var box = document.createElement('div');
    box.className = 'api-branch-detail fill';
    // Its box declares its constraint (goal/G47.1, -browser): what it holds stays inside; a dropdown's list is a popover, above it.
    // IT SCROLLS ITS OWN BODY, filling its host under the panel's title bar, which stays (Q21, Andy: the panel itself scrolling
    // is "the wrong spot"); it has no toolbar of its own, so the whole of it scrolls.
    if (box.style) box.style.overflow = 'auto';
    host.appendChild(box);
    verbsOf(branch).then(function (all) {
      if (gone) return;
      var verbs = Object.keys(all).sort();
      box.innerHTML = '<div class="api-branch-detail-name">' + esc(branch) + '</div>' + (verbs.length ? verbs.map(function (v) {
        var spec = all[v];
        var req = spec && typeof spec === 'object' ? Object.keys(spec) : [];
        return '<div class="api-branch-detail-verb" data-verb="' + esc(v) + '"><span class="api-branch-detail-path">' + esc(branch + '.' + v) + '</span> ' +
          '<span class="api-branch-detail-request">' + esc(req.length ? '{ ' + req.join(', ') + ' }' : '{}') + '</span></div>';
      }).join('') : '<div class="job-log-empty">no verbs</div>');
    }, function () { if (!gone) box.textContent = 'The branch ' + branch + ' could not be read.'; });
    return {
      destroy: function () {
        gone = true;
        if (box.parentNode) box.parentNode.removeChild(box);
      },
    };
  }

  // ITS PLACE ON THE SPIRIT OBJECT, AS ON DISC (goal/G43.18, Q5): merged into, so a search and the parts in its folder load in any order.
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
