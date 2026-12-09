'use strict';
(function () {
  var APP = /^spirit\/app\/([^/]+)$/;

  function sp() { return window.spirit || {}; }
  var APP_BRANCH = null;
  var store = typeof sp().requireScript === 'function' ? Promise.resolve(sp().readyPromise).then(function () { return sp().requireScript('spirit/app/script.js'); }).then(function (b) { APP_BRANCH = b || null; }, function () {  }) : Promise.resolve();

  function createForApp(host, key) {
    var gone = false;
    var off = function () {};
    var shown = null;
    function reads() { return (APP_BRANCH && APP_BRANCH.client) || null; }
    function isOn() { var A = reads(); var row = A ? A.rows()[key] : null; return !!row && row.active === true; }
    function isIntrinsic() { var A = reads(); var row = A ? A.rows()[key] : null; return !!row && row.intrinsic === true && row.nodeMount !== true; }
    function press(e) {
      if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
      var want = !isOn();
      Promise.resolve(sp().readyPromise).then(function () { return sp().requireScript('spirit/app/script.js'); }).then(function (a) { return a.activeApp({ key: key, active: want }); }).then(null, function () {  });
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
        try { off(); } catch (e) {  }
      },
    };
  }

  function create(host, opts) {
    var at = String((opts && opts.path) || '');
    if (!APP.test(at) || !host) return { destroy: function () {} };
    return createForApp(host, sp().dottedPath(at));
  }

  module.exports = { create: create };
}());
