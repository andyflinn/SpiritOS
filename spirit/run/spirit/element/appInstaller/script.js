'use strict';
// spirit/run/spirit/element/appInstaller/script.js
// THE APP INSTALLER (goal/G41.1, box v14). Andy: "we need a new standard shell element, the shell/js/appInstaller.js".
// One activate/deactivate button for one app, drawn the same wherever it is used (the Apps list's column, the app's
// details panel); install and uninstall come later. Its contract and its test: ./test/script.md and .js.
//
//   create(host, { path }) -> { destroy() }; path is the app's folder, spirit/app/<name> (goal/G49.38: no <name>.js names it).
//
//   An app in spirit/app is on while its row says active: true; a press asks the node, spirit.requireScript('spirit/app/script.js')'s answer.activeApp, and the
//   button draws what the stream then brings (goal/G43.9). An intrinsic app gets no button: intrinsic is the
//   development team's, by hand. Any other path gets nothing: the old shell's face parts, which switched a shell app,
//   are gone (goal/G43.20; Andy: "drop the old shells face parts altogether.").
(function () {
  var APP = /^spirit\/app\/([^/]+)$/;

  function sp() { return window.spirit || {}; }
  var APP_BRANCH = null;
  var store = typeof sp().requireScript === 'function' ? Promise.resolve(sp().readyPromise).then(function () { return sp().requireScript('spirit/app/script.js'); }).then(function (b) { APP_BRANCH = b || null; }, function () { /* not started: no rows */ }) : Promise.resolve();

  // AN APP IN spirit/app: ONE STATE, THE ROW'S ACTIVE.
  function createForApp(host, key) {
    var gone = false;
    var off = function () {};
    var shown = null;
    function reads() { return (APP_BRANCH && APP_BRANCH.client) || null; }
    function isOn() { var A = reads(); var row = A ? A.rows()[key] : null; return !!row && row.active === true; }
    // AN INTRINSIC APP GETS NO BUTTON (goal/G43.15): its row says so, and app.active would refuse it.
    // Since goal/G49.36 only a shell-only intrinsic app: one with a server is switched as any app is.
    function isIntrinsic() { var A = reads(); var row = A ? A.rows()[key] : null; return !!row && row.intrinsic === true && row.nodeMount !== true; }
    function press(e) {
      if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
      var want = !isOn();
      // The app branch by its script.js path, once the page is ready (goal/G49.6: never by a name).
      Promise.resolve(sp().readyPromise).then(function () { return sp().requireScript('spirit/app/script.js'); }).then(function (a) { return a.activeApp({ key: key, active: want }); }).then(null, function () { /* not written: the button stays as the node last said */ });
    }
    function render() {
      if (gone || !host) return;
      if (isIntrinsic()) { shown = null; host.innerHTML = ''; return; }
      var on = isOn();
      if (on === shown) return;
      shown = on;
      host.innerHTML = '<button type="button" class="app-installer" data-on="' + (on ? 'true' : 'false') + '">' + (on ? 'Deactivate' : 'Activate') + '</button>';
      var b = host.querySelector('button');
      if (b) b.addEventListener('click', press);
    }
    Promise.all([sp().requireScript('spirit/app/script.js'), store]).then(function () {
      if (gone) return;
      render();
      var A = reads();
      if (A) off = A.watch(key, render) || off;
    });
    return {
      destroy: function () {
        if (gone) return;
        gone = true;
        try { off(); } catch (e) { /* gone already */ }
      },
    };
  }

  function create(host, opts) {
    var at = String((opts && opts.path) || '');
    if (!APP.test(at) || !host) return { destroy: function () {} };
    // THE APP BY ITS ID, ITS FOLDER IN DOTS (goal/G49.19; wsl's red): the manager keys its rows and takes app.active by spirit.app.<name>,
    // never the folder's last name.
    return createForApp(host, sp().dottedPath(at));
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
